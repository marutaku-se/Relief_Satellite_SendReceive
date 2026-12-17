import fs from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  buildShareUrl,
  createWifiShareController,
  generateQrDataUrl,
  listLocalIpv4Addresses,
} from '../src/main/transfer/wifiShareServer';

function sendHttpRequest(
  url: string,
  method = 'GET',
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: Buffer }> {
  return new Promise((resolve, reject) => {
    const req = http.request(url, { method }, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () => {
        resolve({
          status: res.statusCode ?? 0,
          headers: res.headers,
          body: Buffer.concat(chunks),
        });
      });
    });
    req.on('error', reject);
    req.end();
  });
}

describe('wifiShareServer', () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      const fn = cleanups.pop();
      if (fn) {
        await fn().catch(() => undefined);
      }
    }
  });

  it('prioritizes Wi-Fi over Ethernet and excludes virtual/APIPA when real LAN exists', () => {
    const interfaces = listLocalIpv4Addresses({
      'vEthernet (WSL)': [
        {
          address: '172.25.16.1',
          netmask: '255.255.240.0',
          family: 'IPv4',
          mac: '00:00:00:00:00:00',
          internal: false,
          cidr: '172.25.16.1/20',
        },
      ],
      'イーサネット': [
        {
          address: '10.0.0.5',
          netmask: '255.255.255.0',
          family: 'IPv4',
          mac: '00:00:00:00:00:01',
          internal: false,
          cidr: '10.0.0.5/24',
        },
      ],
      'Wi-Fi': [
        {
          address: '192.168.1.45',
          netmask: '255.255.255.0',
          family: 'IPv4',
          mac: '00:00:00:00:00:02',
          internal: false,
          cidr: '192.168.1.45/24',
        },
      ],
      'APIPA Adapter': [
        {
          address: '169.254.10.20',
          netmask: '255.255.0.0',
          family: 'IPv4',
          mac: '00:00:00:00:00:03',
          internal: false,
          cidr: '169.254.10.20/16',
        },
      ],
      Loopback: [
        {
          address: '127.0.0.1',
          netmask: '255.0.0.0',
          family: 'IPv4',
          mac: '00:00:00:00:00:04',
          internal: true,
          cidr: '127.0.0.1/8',
        },
      ],
    });

    expect(interfaces).toEqual([
      { name: 'Wi-Fi', address: '192.168.1.45' },
      { name: 'イーサネット', address: '10.0.0.5' },
      { name: 'vEthernet (WSL)', address: '172.25.16.1' },
    ]);
  });

  it('builds URL without filename and generates SVG data URL QR code', async () => {
    const url = buildShareUrl('192.168.1.45', 8765);
    expect(url).toBe('http://192.168.1.45:8765');

    const qr = await generateQrDataUrl(url);
    expect(qr.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);
    expect(decodeURIComponent(qr)).toContain('<svg');
  });

  it('serves RELIEF.db via GET/HEAD, rejects other paths/methods, and stops cleanly', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-wifi-'));
    const tempDbPath = path.join(tempDir, 'RELIEF.db');
    const payload = Buffer.from('SQLite format 3\0test-payload-12345', 'utf8');
    await fs.writeFile(tempDbPath, payload);

    const controller = createWifiShareController();
    cleanups.push(async () => {
      await controller.stop();
      await fs.rm(tempDir, { recursive: true, force: true });
    });

    const started = await controller.start(tempDbPath, { host: '127.0.0.1', port: 0 });
    expect(started.running).toBe(true);
    expect(started.port).toBeGreaterThan(0);
    expect(started.url).toBe(`http://${started.selectedIp}:${started.port}`);
    expect(started.url).not.toContain('RELIEF.db');
    expect(started.qrDataUrl?.startsWith('data:image/svg+xml;charset=utf-8,')).toBe(true);

    const baseUrl = `http://127.0.0.1:${started.port}`;

    const rootHeadRes = await sendHttpRequest(`${baseUrl}/`, 'HEAD');
    expect(rootHeadRes.status).toBe(200);
    expect(rootHeadRes.headers['content-length']).toBe(String(payload.length));
    expect(rootHeadRes.body.length).toBe(0);

    const rootGetRes = await sendHttpRequest(`${baseUrl}/`, 'GET');
    expect(rootGetRes.status).toBe(200);
    expect(rootGetRes.headers['content-type']).toBe('application/octet-stream');
    expect(rootGetRes.headers['content-disposition']).toContain('RELIEF.db');
    expect(rootGetRes.body.equals(payload)).toBe(true);

    const headRes = await sendHttpRequest(`${baseUrl}/RELIEF.db`, 'HEAD');
    expect(headRes.status).toBe(200);
    expect(headRes.headers['content-length']).toBe(String(payload.length));
    expect(headRes.body.length).toBe(0);

    const getRes = await sendHttpRequest(`${baseUrl}/RELIEF.db`, 'GET');
    expect(getRes.status).toBe(200);
    expect(getRes.headers['content-type']).toBe('application/octet-stream');
    expect(getRes.headers['content-disposition']).toContain('RELIEF.db');
    expect(getRes.body.equals(payload)).toBe(true);

    const healthRes = await sendHttpRequest(`${baseUrl}/health`, 'GET');
    expect(healthRes.status).toBe(200);
    expect(JSON.parse(healthRes.body.toString('utf8'))).toEqual({
      ok: true,
      fileName: 'RELIEF.db',
      byteSize: payload.length,
    });

    const notFoundRes = await sendHttpRequest(`${baseUrl}/other.txt`, 'GET');
    expect(notFoundRes.status).toBe(404);

    const traversalRes = await sendHttpRequest(`${baseUrl}/../package.json`, 'GET');
    expect(traversalRes.status).toBe(404);

    const postRes = await sendHttpRequest(`${baseUrl}/RELIEF.db`, 'POST');
    expect(postRes.status).toBe(405);

    const stopped = await controller.stop();
    expect(stopped.running).toBe(false);
  });

  it('rejects starting when target SQLite file does not exist', async () => {
    const controller = createWifiShareController();
    await expect(
      controller.start(path.join(os.tmpdir(), 'non-existent-relief-db.db')),
    ).rejects.toThrow();
  });
});
