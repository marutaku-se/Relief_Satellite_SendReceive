import { useState } from 'react';
import type { DbConnectionConfig, DbTestResult } from '../../../shared/types';
import {
  BTN_GHOST,
  BTN_GHOST_SM,
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD_CLASS,
  CODE_CHIP_CLASS,
  INPUT_CLASS,
} from '../styles/uiClasses';

interface ConnectionSettingsPanelProps {
  config: DbConnectionConfig;
  onChange: (next: DbConnectionConfig) => void;
  onSave: () => Promise<void>;
  onTest: () => Promise<DbTestResult | null>;
  isSaving: boolean;
  isTesting: boolean;
  testStatus: { ok: boolean; message: string; detail?: string } | null;
  defaultExpanded?: boolean;
}

export function ConnectionSettingsPanel({
  config,
  onChange,
  onSave,
  onTest,
  isSaving,
  isTesting,
  testStatus,
  defaultExpanded = false,
}: ConnectionSettingsPanelProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [showPassword, setShowPassword] = useState(false);

  const updateField = <K extends keyof DbConnectionConfig>(
    key: K,
    value: DbConnectionConfig[K],
  ) => {
    onChange({ ...config, [key]: value });
  };

  return (
    <section className={CARD_CLASS}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="m-0 text-[15px] font-bold">SQL Server 接続設定</h2>
          <p className="mt-1 mb-0 text-[12.5px] text-slate-600">
            接続先: <code className={CODE_CHIP_CLASS}>{config.serverRaw}</code> / DB:{' '}
            <code className={CODE_CHIP_CLASS}>{config.database}</code> / ユーザー:{' '}
            <code className={CODE_CHIP_CLASS}>{config.user}</code>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={BTN_SECONDARY}
            onClick={() => void onTest()}
            disabled={isTesting || isSaving}
          >
            {isTesting ? '接続確認中...' : '接続テスト'}
          </button>
          <button
            type="button"
            className={BTN_GHOST}
            onClick={() => setIsExpanded((prev) => !prev)}
          >
            {isExpanded ? '設定を閉じる' : '設定を編集'}
          </button>
        </div>
      </div>

      {testStatus && (
        <div
          className={`mt-3 rounded-md border px-3.5 py-2.5 ${
            testStatus.ok
              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
              : 'border-red-300 bg-red-50 text-red-800'
          }`}
        >
          <div className="text-[13.5px] font-semibold">{testStatus.message}</div>
          {testStatus.detail && (
            <div className="mt-1 text-xs break-all opacity-90">{testStatus.detail}</div>
          )}
        </div>
      )}

      {isExpanded && (
        <div className="mt-3.5 border-t border-slate-200 pt-3.5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="text-xs font-semibold text-slate-600">
                サーバー名（ホスト,ポート\インスタンス）
              </span>
              <input
                type="text"
                className={INPUT_CLASS}
                value={config.serverRaw}
                onChange={(e) => updateField('serverRaw', e.target.value)}
                placeholder="PGT1574I63,1435\MSSQLSERVER2"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600">データベース名</span>
              <input
                type="text"
                className={INPUT_CLASS}
                value={config.database}
                onChange={(e) => updateField('database', e.target.value)}
                placeholder="ハタリキ"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600">
                ログインID（SQL Server認証）
              </span>
              <input
                type="text"
                className={INPUT_CLASS}
                value={config.user}
                onChange={(e) => updateField('user', e.target.value)}
                placeholder="sa"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-slate-600">パスワード</span>
              <div className="flex items-center gap-2">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className={INPUT_CLASS}
                  value={config.password}
                  onChange={(e) => updateField('password', e.target.value)}
                />
                <button
                  type="button"
                  className={BTN_GHOST_SM}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? '隠す' : '表示'}
                </button>
              </div>
            </label>
          </div>

          <div className="mt-3 flex flex-wrap gap-4.5">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px]">
              <input
                type="checkbox"
                checked={config.encrypt}
                onChange={(e) => updateField('encrypt', e.target.checked)}
              />
              <span>TLS暗号化を有効にする（Encrypt）</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px]">
              <input
                type="checkbox"
                checked={config.trustServerCertificate}
                onChange={(e) => updateField('trustServerCertificate', e.target.checked)}
              />
              <span>自己署名証明書を信頼する（TrustServerCertificate）</span>
            </label>
          </div>

          <div className="mt-3.5 flex justify-end">
            <button
              type="button"
              className={BTN_PRIMARY}
              onClick={() => void onSave()}
              disabled={isSaving || isTesting}
            >
              {isSaving ? '保存中...' : '接続設定を保存'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
