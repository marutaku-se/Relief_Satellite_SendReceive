import { useEffect, useRef, useState } from 'react';
import type { WifiShareStatus } from '../../../shared/types';
import {
  BTN_GHOST_SM,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CODE_CHIP_CLASS,
  INPUT_CLASS,
} from '../styles/uiClasses';

interface WifiShareSectionProps {
  sqliteFilePath: string | null;
  disabled?: boolean;
  externalResetKey?: number;
}

export function WifiShareSection({
  sqliteFilePath,
  disabled = false,
  externalResetKey = 0,
}: WifiShareSectionProps) {
  const [status, setStatus] = useState<WifiShareStatus | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const qrContainerRef = useRef<HTMLDivElement | null>(null);
  const shouldScrollToQrRef = useRef(false);

  useEffect(() => {
    let active = true;
    void window.electronAPI
      .getWifiShareStatus()
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          setStatus(res.data);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [externalResetKey]);

  const handleStart = async () => {
    if (!sqliteFilePath) return;
    setIsWorking(true);
    setErrorMessage(null);
    setCopied(false);
    try {
      const res = await window.electronAPI.startWifiShare(sqliteFilePath);
      if (res.ok) {
        if (res.data.running) {
          shouldScrollToQrRef.current = true;
        }
        setStatus(res.data);
      } else {
        setErrorMessage(res.error);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setIsWorking(false);
    }
  };

  const handleStop = async () => {
    setIsWorking(true);
    setErrorMessage(null);
    setCopied(false);
    try {
      const res = await window.electronAPI.stopWifiShare();
      if (res.ok) {
        setStatus(res.data);
      } else {
        setErrorMessage(res.error);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setIsWorking(false);
    }
  };

  const handleSelectIp = async (ip: string) => {
    setIsWorking(true);
    setErrorMessage(null);
    setCopied(false);
    try {
      const res = await window.electronAPI.selectWifiShareIp(ip);
      if (res.ok) {
        setStatus(res.data);
      } else {
        setErrorMessage(res.error);
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : String(error));
    } finally {
      setIsWorking(false);
    }
  };

  const handleCopyUrl = async () => {
    if (!status?.url) return;
    try {
      await navigator.clipboard.writeText(status.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMessage('クリップボードへのコピーに失敗しました。URLを手動でコピーしてください。');
    }
  };

  const isRunning = Boolean(status?.running && status.url && status.qrDataUrl);

  useEffect(() => {
    if (!isRunning || !shouldScrollToQrRef.current) return;
    shouldScrollToQrRef.current = false;
    const rafId = window.requestAnimationFrame(() => {
      qrContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [isRunning]);

  return (
    <div className="mt-4 border-t border-slate-200 pt-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="m-0 text-[14px] font-bold text-slate-900">
            Wi-Fi 経由でモバイルへ送信（RELIEF.db）
          </h3>
          <p className="mt-0.5 mb-0 text-xs text-slate-600">
            簡易 Web サーバーを起動し、同じ Wi-Fi 内のモバイル端末から{' '}
            <code className={CODE_CHIP_CLASS}>RELIEF.db</code> を直接ダウンロードできます。
          </p>
        </div>

        <div className="flex items-center gap-2">
          {isRunning && status ? (
            <>
              <span className="inline-flex items-center rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                共有中（ポート {status.port}）
              </span>
              <button
                type="button"
                disabled={isWorking}
                onClick={() => void handleStop()}
                className="inline-flex h-9 cursor-pointer items-center justify-center rounded-md border border-red-300 bg-red-50 px-3.5 text-[13px] font-semibold whitespace-nowrap text-red-700 transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-55"
              >
                {isWorking ? '停止中...' : 'Wi-Fi共有を停止'}
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={!sqliteFilePath || disabled || isWorking}
              onClick={() => void handleStart()}
              className={BTN_PRIMARY}
            >
              {isWorking ? '起動中...' : 'Wi-Fi共有を開始'}
            </button>
          )}
        </div>
      </div>

      {!isRunning && !sqliteFilePath && (
        <p className="mt-2 mb-0 text-xs text-slate-500">
          ※「データ作成開始」で RELIEF.db を作成すると、Wi-Fi 共有を開始できます。
        </p>
      )}

      {errorMessage && (
        <div className="mt-2.5 rounded-md border border-red-300 bg-red-50 px-3 py-2 text-xs font-semibold text-red-800">
          {errorMessage}
        </div>
      )}

      {isRunning && status && status.url && status.qrDataUrl && (
        <div
          ref={qrContainerRef}
          className="mt-3 flex flex-col gap-4 rounded-lg border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-start"
        >
          <div className="flex flex-col items-center gap-1.5 self-center sm:self-start">
            <img
              src={status.qrDataUrl}
              alt="RELIEF.db ダウンロード用 QR コード"
              className="h-[196px] w-[196px] shrink-0 rounded-md border border-slate-200 bg-white p-1"
            />
            <span className="text-[11px] font-medium text-slate-500">
              モバイルで読み取って取得
            </span>
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <div>
              <div className="text-xs font-semibold text-slate-600">ダウンロード URL</div>
              <div className="mt-1 flex flex-wrap items-center gap-2">
                <code className={`${CODE_CHIP_CLASS} break-all text-[13px] font-bold`}>
                  {status.url}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyUrl()}
                  className={copied ? BTN_GHOST_SM : BTN_SECONDARY}
                >
                  {copied ? 'コピーしました' : 'URLをコピー'}
                </button>
              </div>
            </div>

            {status.interfaces.length > 1 && (
              <label className="flex max-w-sm flex-col gap-1">
                <span className="text-xs font-semibold text-slate-600">
                  ネットワーク（IPアドレス）切替
                </span>
                <select
                  className={INPUT_CLASS}
                  value={status.selectedIp ?? ''}
                  disabled={isWorking}
                  onChange={(e) => void handleSelectIp(e.target.value)}
                >
                  {status.interfaces.map((iface) => (
                    <option key={iface.address} value={iface.address}>
                      {iface.name} ({iface.address})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <div className="text-xs text-slate-600">
              配信ファイル: <strong>{status.fileName}</strong>
              {status.byteSize !== null && (
                <span>（{status.byteSize.toLocaleString()} bytes）</span>
              )}
            </div>

            <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-[11.5px] text-amber-900">
              <div>・PC とモバイル端末が同じ Wi-Fi ネットワークに接続されている必要があります。</div>
              <div>・認証／トークンなしの簡易サーバーのため、転送完了後は「Wi-Fi共有を停止」を押してください。</div>
              <div>・初回起動時に Windows ファイアウォールの確認画面が出た場合は、プライベートネットワークを許可してください。</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
