import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import QRCode from 'qrcode';
import type { NetworkInterfaceOption, WifiShareStatus } from '../../shared/types';

export const DEFAULT_WIFI_SHARE_PORT = 8765;
export const SHARED_DB_FILENAME = 'RELIEF.db';

const VIRTUAL_ADAPTER_PATTERN =
  /vethernet|hyper-v|vmware|virtualbox|vbox|wsl|docker|loopback|tailscale|zerotier|hamachi|bluetooth/i;
const WIFI_ADAPTER_PATTERN = /wi-?fi|wlan|wireless|ワイヤレス/i;
const ETHERNET_ADAPTER_PATTERN = /ethernet|イーサネット/i;

function scoreInterface(name: string, address: string): number {
  let score = 0;

  if (VIRTUAL_ADAPTER_PATTERN.test(name)) {
    score -= 1000;
  }
  if (WIFI_ADAPTER_PATTERN.test(name)) {
    score += 300;
  } else if (ETHERNET_ADAPTER_PATTERN.test(name)) {
    score += 200;
  }

  if (address.startsWith('192.168.')) {
    score += 100;
  } else if (address.startsWith('10.')) {
    score += 60;
  } else if (/^172\.(1[6-9]|2\d|3[01])\./.test(address)) {
    score += 40;
  }

  return score;
}

export function listLocalIpv4Addresses(
  rawInterfaces: NodeJS.Dict<os.NetworkInterfaceInfo[]> = os.networkInterfaces(),
): NetworkInterfaceOption[] {
  const candidates: NetworkInterfaceOption[] = [];

  for (const [name, entries] of Object.entries(rawInterfaces)) {
    if (!entries) continue;
    for (const iface of entries) {
      const isIpv4 = iface.family === 'IPv4' || (iface.family as unknown) === 4;
      if (!isIpv4 || iface.internal || !iface.address) {
        continue;
      }
      candidates.push({ name, address: iface.address });
    }
  }

  const nonApipa = candidates.filter((item) => !item.address.startsWith('169.254.'));
  const filtered = nonApipa.length > 0 ? nonApipa : candidates;

  filtered.sort((a, b) => {
    const scoreDiff = scoreInterface(b.name, b.address) - scoreInterface(a.name, a.address);
    if (scoreDiff !== 0) return scoreDiff;
    return a.address.localeCompare(b.address);
  });

  return filtered;
}

export function buildShareUrl(ip: string, port: number): string {
  return `http://${ip}:${port}`;
}

export async function generateQrDataUrl(url: string): Promise<string> {
  const svg = await QRCode.toString(url, {
    type: 'svg',
    margin: 2,
    width: 220,
  });
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function createEmptyStatus(): WifiShareStatus {
  return {
    running: false,
    filePath: null,
    fileName: null,
    byteSize: null,
    port: null,
    selectedIp: null,
    interfaces: [],
    url: null,
    qrDataUrl: null,
    startedAt: null,
  };
}

function listenOnPort(server: http.Server, host: string, port: number): Promise<number> {
  return new Promise((resolve, reject) => {
    const onError = (err: Error) => {
      server.removeListener('listening', onListening);
      reject(err);
    };
    const onListening = () => {
      server.removeListener('error', onError);
      const addr = server.address();
      if (!addr || typeof addr === 'string') {
        reject(new Error('HTTPサーバーの待機ポートを取得できませんでした。'));
        return;
      }
      resolve(addr.port);
    };

    server.once('error', onError);
    server.once('listening', onListening);
    server.listen(port, host);
  });
}

async function bindServerWithFallback(
  server: http.Server,
  host: string,
  preferredPort: number,
): Promise<number> {
  try {
    return await listenOnPort(server, host, preferredPort);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (preferredPort !== 0 && code === 'EADDRINUSE') {
      return await listenOnPort(server, host, 0);
    }
    throw error;
  }
}

export function createWifiShareController() {
  let activeServer: http.Server | null = null;
  let state: WifiShareStatus = createEmptyStatus();

  const stop = async (): Promise<WifiShareStatus> => {
    const server = activeServer;
    activeServer = null;
    state = createEmptyStatus();

    if (server) {
      await new Promise<void>((resolve) => {
        (server as http.Server & { closeAllConnections?: () => void }).closeAllConnections?.();
        server.close(() => resolve());
      });
    }

    return { ...state, interfaces: [] };
  };

  const getStatus = (): WifiShareStatus => ({
    ...state,
    interfaces: state.interfaces.map((iface) => ({ ...iface })),
  });

  const start = async (
    filePath: string,
    options?: { port?: number; host?: string },
  ): Promise<WifiShareStatus> => {
    const normalizedPath = filePath.trim();
    if (!normalizedPath) {
      throw new Error('共有対象の SQLite ファイルパスが指定されていません。');
    }

    let initialStat;
    try {
      initialStat = await fs.stat(normalizedPath);
    } catch {
      throw new Error(`SQLite ファイルが見つかりません: ${normalizedPath}`);
    }
    if (!initialStat.isFile()) {
      throw new Error(`指定パスはファイルではありません: ${normalizedPath}`);
    }

    await stop();

    const server = http.createServer((req, res) => {
      const method = (req.method ?? 'GET').toUpperCase();
      if (method !== 'GET' && method !== 'HEAD') {
        res.writeHead(405, {
          Allow: 'GET, HEAD',
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end('Method Not Allowed');
        return;
      }

      let pathname: string;
      try {
        pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
      } catch {
        res.writeHead(400, {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'no-store',
        });
        res.end('Bad Request');
        return;
      }

      if (pathname === '/health') {
        const body = JSON.stringify({
          ok: true,
          fileName: SHARED_DB_FILENAME,
          byteSize: initialStat.size,
        });
        res.writeHead(200, {
          'Content-Type': 'application/json; charset=utf-8',
          'Content-Length': String(Buffer.byteLength(body)),
          'Cache-Control': 'no-store',
        });
        if (method === 'HEAD') {
          res.end();
        } else {
          res.end(body);
        }
        return;
      }

      if (pathname === '/' || pathname === `/${SHARED_DB_FILENAME}`) {
        void (async () => {
          let currentStat;
          try {
            currentStat = await fs.stat(normalizedPath);
            if (!currentStat.isFile()) {
              throw new Error('not a file');
            }
          } catch {
            if (!res.headersSent) {
              res.writeHead(404, {
                'Content-Type': 'text/plain; charset=utf-8',
                'Cache-Control': 'no-store',
              });
              res.end('Not Found');
            }
            return;
          }

          res.writeHead(200, {
            'Content-Type': 'application/octet-stream',
            'Content-Disposition': `attachment; filename="${SHARED_DB_FILENAME}"`,
            'Content-Length': String(currentStat.size),
            'Cache-Control': 'no-store',
          });

          if (method === 'HEAD') {
            res.end();
            return;
          }

          const stream = createReadStream(normalizedPath);
          stream.on('error', () => {
            if (!res.headersSent) {
              res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
              res.end('Failed to read file');
            } else {
              res.destroy();
            }
          });
          res.on('close', () => {
            stream.destroy();
          });
          stream.pipe(res);
        })();
        return;
      }

      res.writeHead(404, {
        'Content-Type': 'text/plain; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end('Not Found');
    });

    const host = options?.host ?? '0.0.0.0';
    const preferredPort = options?.port ?? DEFAULT_WIFI_SHARE_PORT;

    let actualPort: number;
    try {
      actualPort = await bindServerWithFallback(server, host, preferredPort);
    } catch (error) {
      server.close();
      throw error;
    }

    const interfaces = listLocalIpv4Addresses();
    const selectedIp = interfaces[0]?.address ?? '127.0.0.1';
    const url = buildShareUrl(selectedIp, actualPort);
    const qrDataUrl = await generateQrDataUrl(url);

    activeServer = server;
    state = {
      running: true,
      filePath: normalizedPath,
      fileName: SHARED_DB_FILENAME,
      byteSize: initialStat.size,
      port: actualPort,
      selectedIp,
      interfaces,
      url,
      qrDataUrl,
      startedAt: new Date().toISOString(),
    };

    return getStatus();
  };

  const selectIp = async (ip: string): Promise<WifiShareStatus> => {
    if (!state.running || state.port === null) {
      throw new Error('Wi-Fi 共有サーバーが起動していません。');
    }
    const matched = state.interfaces.find((iface) => iface.address === ip);
    if (!matched) {
      throw new Error(`選択された IP アドレスが見つかりません: ${ip}`);
    }

    const url = buildShareUrl(matched.address, state.port);
    const qrDataUrl = await generateQrDataUrl(url);
    state = {
      ...state,
      selectedIp: matched.address,
      url,
      qrDataUrl,
    };
    return getStatus();
  };

  return {
    start,
    stop,
    getStatus,
    selectIp,
  };
}

const defaultController = createWifiShareController();

export const startWifiShareServer = defaultController.start;
export const stopWifiShareServer = defaultController.stop;
export const getWifiShareStatus = defaultController.getStatus;
export const selectWifiShareIp = defaultController.selectIp;
