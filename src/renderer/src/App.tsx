import { useEffect, useState } from 'react';
import {
  DEFAULT_KENSHIN_YOTEI_OPTIONS,
  type AppSettings,
  type DbConnectionConfig,
  type DbTestResult,
  type KenshinYoteiOptions,
} from '../../shared/types';
import { ConnectionSettingsPanel } from './components/ConnectionSettingsPanel';
import { KaisyaExportPanel } from './components/KaisyaExportPanel';
import { Sidebar, type NavSection } from './components/Sidebar';
import { TouyuOrderPanel } from './components/TouyuOrderPanel';
import { CARD_CLASS } from './styles/uiClasses';

const FALLBACK_SETTINGS: AppSettings = {
  db: {
    serverRaw: 'PGT1574I63,1435\\MSSQLSERVER2',
    database: 'ハタリキ',
    user: 'sa',
    password: 'k123',
    encrypt: false,
    trustServerCertificate: true,
    connectionTimeoutMs: 15000,
    requestTimeoutMs: 30000,
  },
  lastOutputDir: '',
  excludeDeleted: true,
  hhtMdbPath: '',
  kenshinYoteiOptions: { ...DEFAULT_KENSHIN_YOTEI_OPTIONS },
};

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(FALLBACK_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testStatus, setTestStatus] = useState<{
    ok: boolean;
    message: string;
    detail?: string;
  } | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState<NavSection>('export');

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        if (!window.electronAPI) {
          throw new Error('Electron preload API (electronAPI) の初期化に失敗しました。');
        }
        const res = await window.electronAPI.loadConfig();
        if (active) {
          if (res.ok) {
            setSettings(res.data);
          } else {
            setTestStatus({ ok: false, message: `設定の読み込みに失敗しました: ${res.error}` });
          }
        }
      } catch (error) {
        if (active) {
          const msg = error instanceof Error ? error.message : String(error);
          setTestStatus({ ok: false, message: `初期化エラー: ${msg}` });
        }
      } finally {
        if (active) {
          setIsLoaded(true);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleDbChange = (db: DbConnectionConfig) => {
    setSettings((prev) => ({ ...prev, db }));
    setTestStatus(null);
  };

  const handleKenshinYoteiOptionsChange = (kenshinYoteiOptions: KenshinYoteiOptions) => {
    const next: AppSettings = { ...settings, kenshinYoteiOptions };
    setSettings(next);
    void window.electronAPI?.saveConfig(next);
  };

  const handleSaveConfig = async () => {
    setIsSaving(true);
    try {
      const res = await window.electronAPI.saveConfig(settings);
      if (res.ok) {
        setSettings(res.data);
        setTestStatus({ ok: true, message: '接続設定をローカルに保存しました。' });
      } else {
        setTestStatus({ ok: false, message: `設定の保存に失敗しました: ${res.error}` });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestConnection = async (): Promise<DbTestResult | null> => {
    setIsTesting(true);
    setTestStatus(null);
    try {
      const res = await window.electronAPI.testConnection(settings.db);
      if (!res.ok) {
        setTestStatus({ ok: false, message: res.error });
        return null;
      }
      setTestStatus({
        ok: true,
        message: res.data.message,
        detail: res.data.serverVersion,
      });
      return res.data;
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-slate-100 text-slate-900">
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-800 bg-slate-900 py-3.5 pr-6 pl-3 text-slate-50">
        <button
          type="button"
          onClick={() => setIsSidebarOpen((prev) => !prev)}
          aria-label={isSidebarOpen ? 'サイドバーを閉じる' : 'サイドバーを開く'}
          aria-expanded={isSidebarOpen}
          aria-controls="app-sidebar"
          title={isSidebarOpen ? 'サイドバーを閉じる' : 'サイドバーを開く'}
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-200 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-400"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M3.75 6.75h16.5M3.75 12h16.5M3.75 17.25h16.5" />
          </svg>
        </button>
        <div className="min-w-0">
          <h1 className="m-0 text-lg font-bold">RELIEFA Android用データ作成ツール</h1>
          <p className="mt-1 mb-0 text-[12.5px] text-slate-300">
            SQL Server の各種マスタ・実績・検針データから Android 端末向け CSV と SQLite データベース（RELIEF.db）を作成します
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          isOpen={isSidebarOpen}
        />

        <main className="flex min-h-0 min-w-0 flex-1 flex-col gap-3.5 overflow-y-auto px-6 py-4">
          {!isLoaded ? (
            <div className={CARD_CLASS}>設定を読み込み中です...</div>
          ) : (
            <>
              <div className={activeSection === 'settings' ? 'flex flex-col gap-3.5' : 'hidden'}>
                <ConnectionSettingsPanel
                  config={settings.db}
                  onChange={handleDbChange}
                  onSave={handleSaveConfig}
                  onTest={handleTestConnection}
                  isSaving={isSaving}
                  isTesting={isTesting}
                  testStatus={testStatus}
                  defaultExpanded
                />
              </div>
              <div className={activeSection === 'export' ? 'flex flex-col gap-3.5' : 'hidden'}>
                <KaisyaExportPanel
                  dbConfig={settings.db}
                  outputDir={settings.lastOutputDir}
                  excludeDeleted={settings.excludeDeleted}
                  hhtMdbPath={settings.hhtMdbPath}
                  kenshinYoteiOptions={settings.kenshinYoteiOptions}
                  onOutputDirChange={(lastOutputDir) =>
                    setSettings((prev) => ({ ...prev, lastOutputDir }))
                  }
                  onExcludeDeletedChange={(excludeDeleted) =>
                    setSettings((prev) => ({ ...prev, excludeDeleted }))
                  }
                  onHhtMdbPathChange={(hhtMdbPath) =>
                    setSettings((prev) => ({ ...prev, hhtMdbPath }))
                  }
                  onKenshinYoteiOptionsChange={handleKenshinYoteiOptionsChange}
                />
              </div>
              <div
                className={activeSection === 'touyu-order' ? 'flex flex-col gap-3.5' : 'hidden'}
              >
                <TouyuOrderPanel
                  dbConfig={settings.db}
                  isActive={activeSection === 'touyu-order'}
                />
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
