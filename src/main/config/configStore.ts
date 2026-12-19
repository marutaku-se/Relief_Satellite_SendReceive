import fs from 'node:fs/promises';
import path from 'node:path';
import { app, safeStorage } from 'electron';
import {
  DEFAULT_KENSHIN_YOTEI_OPTIONS,
  normalizeKenshinYoteiOptions,
  type AppSettings,
  type KenshinYoteiOptions,
} from '../../shared/types';

interface PersistedSettingsFile {
  db: Omit<AppSettings['db'], 'password'> & {
    encryptedPasswordBase64?: string;
    plainPasswordFallback?: string;
  };
  lastOutputDir: string;
  excludeDeleted: boolean;
  hhtMdbPath?: string;
  kenshinYoteiOptions?: Partial<KenshinYoteiOptions>;
}

const SETTINGS_FILE_NAME = 'settings.json';

function getSettingsPath(): string {
  return path.join(app.getPath('userData'), SETTINGS_FILE_NAME);
}

export function createDefaultSettings(): AppSettings {
  return {
    db: {
      serverRaw: 'PGT1574I63,1435\\MSSQLSERVER2',
      database: 'ハタリキ',
      user: 'sa',
      password: 'k123',
      encrypt: false,
      trustServerCertificate: true,
      connectionTimeoutMs: 15000,
      requestTimeoutMs: 120000,
    },
    lastOutputDir: app.getPath('documents'),
    excludeDeleted: true,
    hhtMdbPath: '',
    kenshinYoteiOptions: { ...DEFAULT_KENSHIN_YOTEI_OPTIONS },
  };
}

function decryptPassword(
  persistedDb: PersistedSettingsFile['db'],
  defaultPassword: string,
): string {
  if (persistedDb.encryptedPasswordBase64 && safeStorage.isEncryptionAvailable()) {
    try {
      const buf = Buffer.from(persistedDb.encryptedPasswordBase64, 'base64');
      return safeStorage.decryptString(buf);
    } catch {
      return defaultPassword;
    }
  }
  if (typeof persistedDb.plainPasswordFallback === 'string') {
    return persistedDb.plainPasswordFallback;
  }
  return defaultPassword;
}

export async function loadSettings(): Promise<AppSettings> {
  const defaults = createDefaultSettings();
  const filePath = getSettingsPath();

  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedSettingsFile>;
    const persistedDb = parsed.db;

    return {
      db: {
        serverRaw: persistedDb?.serverRaw ?? defaults.db.serverRaw,
        database: persistedDb?.database ?? defaults.db.database,
        user: persistedDb?.user ?? defaults.db.user,
        password: persistedDb
          ? decryptPassword(persistedDb, defaults.db.password)
          : defaults.db.password,
        encrypt: persistedDb?.encrypt ?? defaults.db.encrypt,
        trustServerCertificate:
          persistedDb?.trustServerCertificate ?? defaults.db.trustServerCertificate,
        connectionTimeoutMs:
          persistedDb?.connectionTimeoutMs ?? defaults.db.connectionTimeoutMs,
        requestTimeoutMs:
          typeof persistedDb?.requestTimeoutMs === 'number' &&
          persistedDb.requestTimeoutMs >= defaults.db.requestTimeoutMs
            ? persistedDb.requestTimeoutMs
            : defaults.db.requestTimeoutMs,
      },
      lastOutputDir: parsed.lastOutputDir || defaults.lastOutputDir,
      excludeDeleted:
        typeof parsed.excludeDeleted === 'boolean'
          ? parsed.excludeDeleted
          : defaults.excludeDeleted,
      hhtMdbPath:
        typeof parsed.hhtMdbPath === 'string' ? parsed.hhtMdbPath : defaults.hhtMdbPath,
      kenshinYoteiOptions: normalizeKenshinYoteiOptions(parsed.kenshinYoteiOptions),
    };
  } catch {
    return defaults;
  }
}

export async function saveSettings(settings: AppSettings): Promise<AppSettings> {
  const filePath = getSettingsPath();
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  const canEncrypt = safeStorage.isEncryptionAvailable();
  const { password, ...dbWithoutPassword } = settings.db;

  const normalizedKenshinOptions = normalizeKenshinYoteiOptions(settings.kenshinYoteiOptions);

  const payload: PersistedSettingsFile = {
    db: {
      ...dbWithoutPassword,
      ...(canEncrypt
        ? { encryptedPasswordBase64: safeStorage.encryptString(password).toString('base64') }
        : { plainPasswordFallback: password }),
    },
    lastOutputDir: settings.lastOutputDir,
    excludeDeleted: settings.excludeDeleted,
    hhtMdbPath: settings.hhtMdbPath ?? '',
    kenshinYoteiOptions: normalizedKenshinOptions,
  };

  await fs.writeFile(filePath, JSON.stringify(payload, null, 2), 'utf8');
  return {
    ...settings,
    kenshinYoteiOptions: normalizedKenshinOptions,
  };
}
