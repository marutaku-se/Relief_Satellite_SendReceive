import fs from 'node:fs/promises';
import path from 'node:path';
import { BrowserWindow, dialog, ipcMain, shell } from 'electron';
import { IPC_CHANNELS, type MessageBoxOptions } from '../shared/ipc';
import {
  MAX_PREVIEW_ROWS,
  normalizeKenshinYoteiOptions,
  type AppSettings,
  type BatchExportRequest,
  type BatchExportResultItem,
  type CreateTouyuOrderInput,
  type CustomerExportFilter,
  type CustomerSearchField,
  type DbConnectionConfig,
  type ExportCsvRequest,
  type IpcResult,
  type KaisyaFilter,
  type KenshinYoteiOptions,
  type MasterKenshinYoteiRow,
  type SingleExportTarget,
  type UpdateTouyuOrderInput,
} from '../shared/types';
import { loadSettings, saveSettings } from './config/configStore';
import {
  type MdbCommentsData,
  fetchKensinKaisyaComment,
  fetchKensinRyoukinComment,
  readHhtMdbComments,
} from './db/mdbReader';
import {
  fetchCompanyMasters,
  fetchHaisouHikitori,
  fetchHaisouYotei,
  fetchHaisouYoukiMaster,
  fetchHaisouYoukiSetifile,
  fetchHyouji,
  fetchKenshinKako,
  fetchKenshinKonkai,
  fetchKenshinLease,
  fetchKenshinRyoukinhyou,
  fetchKenshinYotei,
  fetchKensinUriageMeisai,
  fetchKinyukikan,
  fetchKokyakuKihon,
  fetchKokyakuKoyu,
  fetchKouzaFurikae,
  fetchKubun,
  fetchNichijiSetteiKenshin,
  fetchNyukosaki,
  fetchSeikyuJisseki,
  fetchSyouhin,
  fetchSyouhinKokyaku,
  fetchYoukiKousei,
  testSqlServerConnection,
  validateCustomerExportFilter,
} from './db/sqlServerClient';
import {
  createTouyuOrder,
  deleteTouyuOrder,
  listTouyuOrders,
  searchCustomersForTouyuOrder,
  updateTouyuOrder,
} from './db/touyuOrderClient';
import {
  getWifiShareStatus,
  selectWifiShareIp,
  startWifiShareServer,
  stopWifiShareServer,
} from './transfer/wifiShareServer';
import {
  DATA_CHIKETTO_CSV_FILENAME,
  createEmptyChikettoRows,
  toChikettoCsvCells,
} from './export/chikettoMapper';
import { writeUtf8BomCsvFile } from './export/csvWriter';
import {
  HAISOU_HIKITORI_CSV_FILENAME,
  toHaisouHikitoriCsvCells,
} from './export/haisouHikitoriMapper';
import {
  DATA_HAISOU_HIKITORI_RIREKI_CSV_FILENAME,
  createEmptyHaisouHikitoriRirekiRows,
  toHaisouHikitoriRirekiCsvCells,
} from './export/haisouHikitoriRirekiMapper';
import {
  HAISOU_KONKAI_CSV_FILENAME,
  createEmptyHaisouKonkaiRows,
  toHaisouKonkaiCsvCells,
} from './export/haisouKonkaiMapper';
import {
  DATA_HAISOU_RIREKI_CSV_FILENAME,
  createEmptyHaisouRirekiRows,
  toHaisouRirekiCsvCells,
} from './export/haisouRirekiMapper';
import {
  HAISOU_TORITUKE_CSV_FILENAME,
  createEmptyHaisouToritukeRows,
  toHaisouToritukeCsvCells,
} from './export/haisouToritukeMapper';
import {
  DATA_HAISOU_TORITUKE_RIREKI_CSV_FILENAME,
  createEmptyHaisouToritukeRirekiRows,
  toHaisouToritukeRirekiCsvCells,
} from './export/haisouToritukeRirekiMapper';
import {
  MASTER_HAISOU_YOTEI_CSV_FILENAME,
  toHaisouYoteiCsvCells,
} from './export/haisouYoteiMapper';
import {
  HAISOU_YOUKI_MASTER_CSV_FILENAME,
  toHaisouYoukiMasterCsvCells,
} from './export/haisouYoukiMasterMapper';
import {
  HAISOU_YOUKI_SETIFILE_CSV_FILENAME,
  toHaisouYoukiSetifileCsvCells,
} from './export/haisouYoukiSetifileMapper';
import { MASTER_HYOUJI_CSV_FILENAME, toHyoujiCsvCells } from './export/hyoujiMapper';
import { MASTER_KAISYA_CSV_FILENAME, toMasterKaisyaCsvCells } from './export/kaisyaMapper';
import {
  MASTER_KENSIN_KAISYA_COMMENT_CSV_FILENAME,
  MASTER_KENSIN_RYOUKIN_COMMENT_CSV_FILENAME,
  toKensinKaisyaCommentCsvCells,
  toKensinRyoukinCommentCsvCells,
} from './export/kenshinCommentMapper';
import {
  MASTER_KENSHIN_KAKO_CSV_FILENAME,
  toKenshinKakoCsvCells,
} from './export/kenshinKakoMapper';
import {
  DATA_KENSHIN_KONKAI_CSV_FILENAME,
  mapKenshinYoteiToKenshinKonkai,
  toKenshinKonkaiCsvCells,
} from './export/kenshinKonkaiMapper';
import {
  MASTER_KENSHIN_LEASE_CSV_FILENAME,
  toKenshinLeaseCsvCells,
} from './export/kenshinLeaseMapper';
import {
  DATA_KENSIN_RIREKI_CSV_FILENAME,
  createEmptyKensinRirekiRows,
  toKensinRirekiCsvCells,
} from './export/kenshinRirekiMapper';
import {
  MASTER_KENSHIN_RYOUKINHYOU_CSV_FILENAME,
  toKenshinRyoukinhyouCsvCells,
} from './export/kenshinRyoukinhyouMapper';
import {
  MASTER_KENSIN_URIAGE_MEISAI_CSV_FILENAME,
  toKensinUriageMeisaiCsvCells,
} from './export/kenshinUriageMeisaiMapper';
import {
  MASTER_KENSHIN_YOTEI_CSV_FILENAME,
  toKenshinYoteiCsvCells,
} from './export/kenshinYoteiMapper';
import {
  MASTER_KINYUKIKAN_CSV_FILENAME,
  toKinyukikanCsvCells,
} from './export/kinyukikanMapper';
import {
  MASTER_KOKYAKU_KIHON_CSV_FILENAME,
  toKokyakuKihonCsvCells,
} from './export/kokyakuKihonMapper';
import {
  MASTER_KOKYAKU_KOYU_CSV_FILENAME,
  toKokyakuKoyuCsvCells,
} from './export/kokyakuKoyuMapper';
import {
  MASTER_KOUZA_FURIKAE_CSV_FILENAME,
  toKouzaFurikaeCsvCells,
} from './export/kouzaFurikaeMapper';
import { MASTER_KUBUN_CSV_FILENAME, toKubunCsvCells } from './export/kubunMapper';
import {
  MASTER_NICHIJI_SETTEI_HAISOU_CSV_FILENAME,
  createNichijiSetteiHaisouRow,
  toNichijiSetteiHaisouCsvCells,
} from './export/nichijiSetteiHaisouMapper';
import {
  MASTER_NICHIJI_SETTEI_KENSHIN_CSV_FILENAME,
  toNichijiSetteiKenshinCsvCells,
} from './export/nichijiSetteiKenshinMapper';
import {
  MASTER_NICHIJI_SETTEI_CSV_FILENAME,
  createNichijiSetteiRow,
  toNichijiSetteiCsvCells,
} from './export/nichijiSetteiMapper';
import {
  MASTER_NICHIJI_SETTEI_NYUKIN_CSV_FILENAME,
  createNichijiSetteiNyukinRow,
  toNichijiSetteiNyukinCsvCells,
} from './export/nichijiSetteiNyukinMapper';
import {
  MASTER_NICHIJI_SETTEI_TOUYU_CSV_FILENAME,
  createNichijiSetteiTouyuRow,
  toNichijiSetteiTouyuCsvCells,
} from './export/nichijiSetteiTouyuMapper';
import {
  DATA_NYUKO_CSV_FILENAME,
  createEmptyNyukoRows,
  toNyukoCsvCells,
} from './export/nyukoMapper';
import {
  DATA_NYUKIN_MEISAI_CSV_FILENAME,
  createEmptyNyukinMeisaiRows,
  toNyukinMeisaiCsvCells,
} from './export/nyukinMeisaiMapper';
import {
  DATA_NYUKIN_RIREKI_CSV_FILENAME,
  createEmptyNyukinRirekiRows,
  toNyukinRirekiCsvCells,
} from './export/nyukinRirekiMapper';
import {
  MASTER_NYUKOSAKI_CSV_FILENAME,
  toNyukosakiCsvCells,
} from './export/nyukosakiMapper';
import {
  MASTER_SEIKYU_JISSEKI_CSV_FILENAME,
  toSeikyuJissekiCsvCells,
} from './export/seikyuJissekiMapper';
import {
  createEmptySqliteExportDataset,
  writeReliefSqliteDatabase,
} from './export/sqliteWriter';
import {
  MASTER_SYOUHIN_KOKYAKU_CSV_FILENAME,
  toSyouhinKokyakuCsvCells,
} from './export/syouhinKokyakuMapper';
import { MASTER_SYOUHIN_CSV_FILENAME, toSyouhinCsvCells } from './export/syouhinMapper';
import {
  MASTER_TENKI_CSV_FILENAME,
  createTenkiRows,
  toTenkiCsvCells,
} from './export/tenkiMapper';
import {
  DATA_TOUYU_URIAGE_CSV_FILENAME,
  createEmptyTouyuUriageRows,
  toTouyuUriageCsvCells,
} from './export/touyuUriageMapper';
import {
  MASTER_YOUKI_KOUSEI_CSV_FILENAME,
  toYoukiKouseiCsvCells,
} from './export/youkiKouseiMapper';

async function wrapIpc<T>(fn: () => Promise<T>): Promise<IpcResult<T>> {
  try {
    const data = await fn();
    return { ok: true, data };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { ok: false, error: message };
  }
}

async function writeTableCsv(
  outputDir: string,
  fileName: string,
  csvRows: readonly (readonly string[])[],
  meta: {
    target: SingleExportTarget;
    label: string;
  },
): Promise<BatchExportResultItem> {
  const filePath = path.join(outputDir, fileName);
  const { byteSize } = await writeUtf8BomCsvFile(filePath, csvRows);
  return {
    target: meta.target,
    label: meta.label,
    fileName,
    filePath,
    rowCount: csvRows.length,
    byteSize,
    exportedAt: new Date().toISOString(),
  };
}

async function persistRecentExportSettings(
  outputDir: string,
  excludeDeleted: boolean,
  hhtMdbPath?: string,
  kenshinYoteiOptions?: KenshinYoteiOptions,
): Promise<void> {
  const currentSettings = await loadSettings();
  await saveSettings({
    ...currentSettings,
    lastOutputDir: outputDir,
    excludeDeleted,
    hhtMdbPath: hhtMdbPath !== undefined ? hhtMdbPath : currentSettings.hhtMdbPath,
    kenshinYoteiOptions:
      kenshinYoteiOptions !== undefined
        ? normalizeKenshinYoteiOptions(kenshinYoteiOptions)
        : currentSettings.kenshinYoteiOptions,
  });
}

export function registerIpcHandlers(getMainWindow: () => BrowserWindow | null): void {
  ipcMain.handle(IPC_CHANNELS.CONFIG_LOAD, () => wrapIpc(() => loadSettings()));

  ipcMain.handle(IPC_CHANNELS.CONFIG_SAVE, (_event, settings: AppSettings) =>
    wrapIpc(() => saveSettings(settings)),
  );

  ipcMain.handle(IPC_CHANNELS.DB_TEST, (_event, config: DbConnectionConfig) =>
    wrapIpc(() => testSqlServerConnection(config)),
  );

  ipcMain.handle(
    IPC_CHANNELS.KAISYA_PREVIEW,
    (_event, config: DbConnectionConfig, filter: KaisyaFilter) =>
      wrapIpc(async () => {
        const rows = await fetchCompanyMasters(config, filter);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KOKYAKU_KOYU_PREVIEW,
    (_event, config: DbConnectionConfig, filter: CustomerExportFilter) =>
      wrapIpc(async () => {
        const rows = await fetchKokyakuKoyu(config, filter);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KOKYAKU_KIHON_PREVIEW,
    (_event, config: DbConnectionConfig, filter: CustomerExportFilter) =>
      wrapIpc(async () => {
        const rows = await fetchKokyakuKihon(config, filter);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KINYUKIKAN_PREVIEW,
    (_event, config: DbConnectionConfig, excludeDeleted: boolean) =>
      wrapIpc(async () => {
        const rows = await fetchKinyukikan(config, excludeDeleted);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(IPC_CHANNELS.NICHIJI_SETTEI_PREVIEW, () =>
    wrapIpc(async () => {
      const row = createNichijiSetteiRow();
      return { rows: [row], totalCount: 1 };
    }),
  );

  ipcMain.handle(
    IPC_CHANNELS.NICHIJI_SETTEI_KENSHIN_PREVIEW,
    (_event, config: DbConnectionConfig) =>
      wrapIpc(async () => {
        const row = await fetchNichijiSetteiKenshin(config);
        return { rows: [row], totalCount: 1 };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KENSHIN_YOTEI_PREVIEW,
    (
      _event,
      config: DbConnectionConfig,
      filter: CustomerExportFilter,
      options: KenshinYoteiOptions,
    ) =>
      wrapIpc(async () => {
        const rows = await fetchKenshinYotei(config, filter, options);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KOUZA_FURIKAE_PREVIEW,
    (_event, config: DbConnectionConfig, filter: CustomerExportFilter) =>
      wrapIpc(async () => {
        const rows = await fetchKouzaFurikae(config, filter);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.YOUKI_KOUSEI_PREVIEW,
    (_event, config: DbConnectionConfig, filter: CustomerExportFilter) =>
      wrapIpc(async () => {
        const rows = await fetchYoukiKousei(config, filter);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.SEIKYU_JISSEKI_PREVIEW,
    (_event, config: DbConnectionConfig, filter: CustomerExportFilter) =>
      wrapIpc(async () => {
        const rows = await fetchSeikyuJisseki(config, filter);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KUBUN_PREVIEW,
    (_event, config: DbConnectionConfig, excludeDeleted: boolean) =>
      wrapIpc(async () => {
        const rows = await fetchKubun(config, excludeDeleted);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.HYOUJI_PREVIEW,
    (_event, config: DbConnectionConfig, excludeDeleted: boolean) =>
      wrapIpc(async () => {
        const rows = await fetchHyouji(config, excludeDeleted);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.SYOUHIN_PREVIEW,
    (_event, config: DbConnectionConfig, excludeDeleted: boolean) =>
      wrapIpc(async () => {
        const rows = await fetchSyouhin(config, excludeDeleted);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KENSHIN_KONKAI_PREVIEW,
    (
      _event,
      config: DbConnectionConfig,
      filter: CustomerExportFilter,
      options: KenshinYoteiOptions,
    ) =>
      wrapIpc(async () => {
        const rows = await fetchKenshinKonkai(config, filter, options);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KENSHIN_LEASE_PREVIEW,
    (_event, config: DbConnectionConfig, filter: CustomerExportFilter) =>
      wrapIpc(async () => {
        const rows = await fetchKenshinLease(config, filter);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KENSHIN_RYOUKINHYOU_PREVIEW,
    (_event, config: DbConnectionConfig) =>
      wrapIpc(async () => {
        const rows = await fetchKenshinRyoukinhyou(config);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KENSHIN_KAKO_PREVIEW,
    (_event, config: DbConnectionConfig, filter: CustomerExportFilter) =>
      wrapIpc(async () => {
        const rows = await fetchKenshinKako(config, filter);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KENSIN_KAISYA_COMMENT_PREVIEW,
    (_event, hhtMdbPath: string) =>
      wrapIpc(async () => {
        const rows = await fetchKensinKaisyaComment(hhtMdbPath);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KENSIN_RYOUKIN_COMMENT_PREVIEW,
    (_event, hhtMdbPath: string) =>
      wrapIpc(async () => {
        const rows = await fetchKensinRyoukinComment(hhtMdbPath);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.KENSIN_URIAGE_MEISAI_PREVIEW,
    (_event, config: DbConnectionConfig, filter: CustomerExportFilter) =>
      wrapIpc(async () => {
        const rows = await fetchKensinUriageMeisai(config, filter);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(IPC_CHANNELS.KENSIN_RIREKI_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyKensinRirekiRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.NICHIJI_SETTEI_TOUYU_PREVIEW, () =>
    wrapIpc(async () => {
      const row = createNichijiSetteiTouyuRow();
      return { rows: [row], totalCount: 1 };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.CHIKETTO_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyChikettoRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.TOUYU_URIAGE_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyTouyuUriageRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.NYUKOSAKI_PREVIEW, (_event, config: DbConnectionConfig) =>
    wrapIpc(async () => {
      const rows = await fetchNyukosaki(config);
      return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.NYUKO_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyNyukoRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.SYOUHIN_KOKYAKU_PREVIEW, (_event, config: DbConnectionConfig) =>
    wrapIpc(async () => {
      const rows = await fetchSyouhinKokyaku(config);
      return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.TENKI_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createTenkiRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.NICHIJI_SETTEI_HAISOU_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = [createNichijiSetteiHaisouRow()];
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.HAISOU_YOTEI_PREVIEW, (_event, config: DbConnectionConfig) =>
    wrapIpc(async () => {
      const rows = await fetchHaisouYotei(config);
      return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
    }),
  );

  ipcMain.handle(
    IPC_CHANNELS.HAISOU_YOUKI_MASTER_PREVIEW,
    (_event, config: DbConnectionConfig) =>
      wrapIpc(async () => {
        const rows = await fetchHaisouYoukiMaster(config);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(
    IPC_CHANNELS.HAISOU_YOUKI_SETIFILE_PREVIEW,
    (_event, config: DbConnectionConfig) =>
      wrapIpc(async () => {
        const rows = await fetchHaisouYoukiSetifile(config);
        return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
      }),
  );

  ipcMain.handle(IPC_CHANNELS.HAISOU_KONKAI_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyHaisouKonkaiRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.HAISOU_HIKITORI_PREVIEW, (_event, config: DbConnectionConfig) =>
    wrapIpc(async () => {
      const rows = await fetchHaisouHikitori(config);
      return { rows: rows.slice(0, MAX_PREVIEW_ROWS), totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.HAISOU_TORITUKE_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyHaisouToritukeRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.HAISOU_RIREKI_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyHaisouRirekiRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.HAISOU_TORITUKE_RIREKI_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyHaisouToritukeRirekiRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.HAISOU_HIKITORI_RIREKI_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyHaisouHikitoriRirekiRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.NICHIJI_SETTEI_NYUKIN_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = [createNichijiSetteiNyukinRow()];
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.NYUKIN_MEISAI_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyNyukinMeisaiRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.NYUKIN_RIREKI_PREVIEW, () =>
    wrapIpc(async () => {
      const rows = createEmptyNyukinRirekiRows();
      return { rows, totalCount: rows.length };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.DIALOG_SELECT_FOLDER, (_event, initialDir?: string) =>
    wrapIpc(async () => {
      const win = getMainWindow();
      const options: Electron.OpenDialogOptions = {
        title: 'CSVファイルの保存先フォルダを選択',
        defaultPath: initialDir || undefined,
        properties: ['openDirectory', 'createDirectory'],
      };
      const result = win
        ? await dialog.showOpenDialog(win, options)
        : await dialog.showOpenDialog(options);

      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }
      return result.filePaths[0];
    }),
  );

  ipcMain.handle(IPC_CHANNELS.DIALOG_SELECT_MDB_FILE, (_event, initialPath?: string) =>
    wrapIpc(async () => {
      const win = getMainWindow();
      const options: Electron.OpenDialogOptions = {
        title: 'コメント用 HHT.MDB ファイルを選択',
        defaultPath: initialPath || undefined,
        properties: ['openFile'],
        filters: [
          { name: 'Access データベース (*.mdb)', extensions: ['mdb'] },
          { name: 'すべてのファイル', extensions: ['*'] },
        ],
      };
      const result = win
        ? await dialog.showOpenDialog(win, options)
        : await dialog.showOpenDialog(options);

      if (result.canceled || result.filePaths.length === 0) {
        return null;
      }
      return result.filePaths[0];
    }),
  );

  ipcMain.handle(IPC_CHANNELS.DIALOG_SHOW_MESSAGE, (_event, msgOptions: MessageBoxOptions) =>
    wrapIpc(async () => {
      const win = getMainWindow();
      const options: Electron.MessageBoxOptions = {
        type: msgOptions.type ?? 'info',
        title: msgOptions.title ?? 'RELIEFA Android用データ作成ツール',
        message: msgOptions.message,
        detail: msgOptions.detail,
        buttons: ['OK'],
      };
      if (win) {
        await dialog.showMessageBox(win, options);
      } else {
        await dialog.showMessageBox(options);
      }
    }),
  );

  ipcMain.handle(IPC_CHANNELS.KAISYA_EXPORT_CSV, (_event, request: ExportCsvRequest) =>
    wrapIpc(async () => {
      const outputDir = request.outputDir.trim();
      if (!outputDir) {
        throw new Error('保存先フォルダを指定してください。');
      }

      const rows = await fetchCompanyMasters(request.config, request.filter);
      const item = await writeTableCsv(
        outputDir,
        MASTER_KAISYA_CSV_FILENAME,
        rows.map(toMasterKaisyaCsvCells),
        { target: 'kaisya', label: '会社マスタ' },
      );

      await persistRecentExportSettings(outputDir, request.filter.excludeDeleted);
      return {
        filePath: item.filePath,
        rowCount: item.rowCount,
        byteSize: item.byteSize,
        exportedAt: item.exportedAt,
      };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.DATA_EXPORT_CSV, (_event, request: BatchExportRequest) =>
    wrapIpc(async () => {
      const outputDir = request.outputDir.trim();
      if (!outputDir) {
        throw new Error('保存先フォルダを指定してください。');
      }

      const shouldRunKenshin = request.executeKenshin !== false;
      const shouldRunTouyu = request.executeTouyu !== false;
      const shouldRunHaisou = request.executeHaisou !== false;
      const shouldRunNyukin = request.executeNyukin !== false;
      validateCustomerExportFilter(request.filter, {
        requireKenshinNengetu: shouldRunKenshin && request.target === 'both',
      });

      let cachedKenshinYoteiRows: MasterKenshinYoteiRow[] | null = null;
      const getKenshinYoteiRows = async (): Promise<MasterKenshinYoteiRow[]> => {
        if (!cachedKenshinYoteiRows) {
          cachedKenshinYoteiRows = await fetchKenshinYotei(
            request.config,
            request.filter,
            request.kenshinYoteiOptions,
          );
        }
        return cachedKenshinYoteiRows;
      };

      let cachedMdbComments: MdbCommentsData | null = null;
      const getMdbComments = async (): Promise<MdbCommentsData> => {
        if (!cachedMdbComments) {
          cachedMdbComments = await readHhtMdbComments(request.hhtMdbPath);
        }
        return cachedMdbComments;
      };

      const items: BatchExportResultItem[] = [];
      const sqliteDataset = createEmptySqliteExportDataset();

      if (request.target === 'kaisya' || request.target === 'both') {
        const kaisyaRows = await fetchCompanyMasters(request.config, {
          codeFrom: request.filter.kaisyaCode.from,
          codeTo: request.filter.kaisyaCode.to,
          excludeDeleted: request.filter.excludeDeleted,
        });
        sqliteDataset.kaisya = kaisyaRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KAISYA_CSV_FILENAME,
            kaisyaRows.map(toMasterKaisyaCsvCells),
            { target: 'kaisya', label: '会社マスタ' },
          ),
        );
      }

      if (request.target === 'kokyaku_koyu' || request.target === 'both') {
        const kokyakuRows = await fetchKokyakuKoyu(request.config, request.filter);
        sqliteDataset.kokyakuKoyu = kokyakuRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KOKYAKU_KOYU_CSV_FILENAME,
            kokyakuRows.map(toKokyakuKoyuCsvCells),
            { target: 'kokyaku_koyu', label: '顧客マスタ固有' },
          ),
        );
      }

      if (request.target === 'kokyaku_kihon' || request.target === 'both') {
        const kihonRows = await fetchKokyakuKihon(request.config, request.filter);
        sqliteDataset.kokyakuKihon = kihonRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KOKYAKU_KIHON_CSV_FILENAME,
            kihonRows.map(toKokyakuKihonCsvCells),
            { target: 'kokyaku_kihon', label: '顧客マスタ基本' },
          ),
        );
      }

      if (request.target === 'kinyukikan' || request.target === 'both') {
        const kinyukikanRows = await fetchKinyukikan(
          request.config,
          request.filter.excludeDeleted,
        );
        sqliteDataset.kinyukikan = kinyukikanRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KINYUKIKAN_CSV_FILENAME,
            kinyukikanRows.map(toKinyukikanCsvCells),
            { target: 'kinyukikan', label: '金融機関マスタ' },
          ),
        );
      }

      if (request.target === 'nichiji_settei' || request.target === 'both') {
        const nichijiRow = createNichijiSetteiRow();
        sqliteDataset.nichijiSettei = [nichijiRow];
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_NICHIJI_SETTEI_CSV_FILENAME,
            [toNichijiSetteiCsvCells(nichijiRow)],
            { target: 'nichiji_settei', label: '日次設定' },
          ),
        );
      }

      if (
        request.target === 'nichiji_settei_kenshin' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const nichijiKenshinRow = await fetchNichijiSetteiKenshin(request.config);
        sqliteDataset.nichijiSetteiKenshin = [nichijiKenshinRow];
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_NICHIJI_SETTEI_KENSHIN_CSV_FILENAME,
            [toNichijiSetteiKenshinCsvCells(nichijiKenshinRow)],
            { target: 'nichiji_settei_kenshin', label: '日次設定_検針' },
          ),
        );
      }

      if (
        request.target === 'kenshin_yotei' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const kenshinYoteiRows = await getKenshinYoteiRows();
        sqliteDataset.kenshinYotei = kenshinYoteiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KENSHIN_YOTEI_CSV_FILENAME,
            kenshinYoteiRows.map(toKenshinYoteiCsvCells),
            { target: 'kenshin_yotei', label: 'ガス検針_検針予定顧客' },
          ),
        );
      }

      if (
        request.target === 'kenshin_konkai' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const yoteiRows = await getKenshinYoteiRows();
        const konkaiRows = yoteiRows.map((row, index) => mapKenshinYoteiToKenshinKonkai(row, index));
        sqliteDataset.kenshinKonkai = konkaiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_KENSHIN_KONKAI_CSV_FILENAME,
            konkaiRows.map(toKenshinKonkaiCsvCells),
            { target: 'kenshin_konkai', label: 'ガス検針_今回検針' },
          ),
        );
      }

      if (
        request.target === 'kenshin_lease' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const leaseRows = await fetchKenshinLease(request.config, request.filter);
        sqliteDataset.kenshinLease = leaseRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KENSHIN_LEASE_CSV_FILENAME,
            leaseRows.map(toKenshinLeaseCsvCells),
            { target: 'kenshin_lease', label: 'ガス検針_リース' },
          ),
        );
      }

      if (
        request.target === 'kenshin_ryoukinhyou' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const ryoukinhyouRows = await fetchKenshinRyoukinhyou(request.config);
        sqliteDataset.kenshinRyoukinhyou = ryoukinhyouRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KENSHIN_RYOUKINHYOU_CSV_FILENAME,
            ryoukinhyouRows.map(toKenshinRyoukinhyouCsvCells),
            { target: 'kenshin_ryoukinhyou', label: 'ガス検針_ガス料金表' },
          ),
        );
      }

      if (
        request.target === 'kenshin_kako' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const kakoRows = await fetchKenshinKako(request.config, request.filter);
        sqliteDataset.kenshinKako = kakoRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KENSHIN_KAKO_CSV_FILENAME,
            kakoRows.map(toKenshinKakoCsvCells),
            { target: 'kenshin_kako', label: 'ガス検針_検針データ_過去' },
          ),
        );
      }

      if (
        request.target === 'kensin_kaisya_comment' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const mdbData = await getMdbComments();
        sqliteDataset.kensinKaisyaComment = mdbData.kaisyaComments;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KENSIN_KAISYA_COMMENT_CSV_FILENAME,
            mdbData.kaisyaComments.map(toKensinKaisyaCommentCsvCells),
            { target: 'kensin_kaisya_comment', label: 'ガス検針_会社コメント' },
          ),
        );
      }

      if (
        request.target === 'kensin_ryoukin_comment' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const mdbData = await getMdbComments();
        sqliteDataset.kensinRyoukinComment = mdbData.ryoukinComments;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KENSIN_RYOUKIN_COMMENT_CSV_FILENAME,
            mdbData.ryoukinComments.map(toKensinRyoukinCommentCsvCells),
            { target: 'kensin_ryoukin_comment', label: 'ガス検針_料金コメント' },
          ),
        );
      }

      if (
        request.target === 'kensin_uriage_meisai' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const uriageRows = await fetchKensinUriageMeisai(request.config, request.filter);
        sqliteDataset.kensinUriageMeisai = uriageRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KENSIN_URIAGE_MEISAI_CSV_FILENAME,
            uriageRows.map(toKensinUriageMeisaiCsvCells),
            { target: 'kensin_uriage_meisai', label: 'ガス検針_売上明細' },
          ),
        );
      }

      if (
        request.target === 'kensin_rireki' ||
        (request.target === 'both' && shouldRunKenshin)
      ) {
        const rirekiRows = createEmptyKensinRirekiRows();
        sqliteDataset.kensinRireki = rirekiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_KENSIN_RIREKI_CSV_FILENAME,
            rirekiRows.map(toKensinRirekiCsvCells),
            { target: 'kensin_rireki', label: 'ガス検針_検針履歴' },
          ),
        );
      }

      if (request.target === 'kouza_furikae' || request.target === 'both') {
        const kouzaRows = await fetchKouzaFurikae(request.config, request.filter);
        sqliteDataset.kouzaFurikae = kouzaRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KOUZA_FURIKAE_CSV_FILENAME,
            kouzaRows.map(toKouzaFurikaeCsvCells),
            { target: 'kouza_furikae', label: '口座振替ファイル' },
          ),
        );
      }

      if (request.target === 'youki_kousei' || request.target === 'both') {
        const youkiRows = await fetchYoukiKousei(request.config, request.filter);
        sqliteDataset.youkiKousei = youkiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_YOUKI_KOUSEI_CSV_FILENAME,
            youkiRows.map(toYoukiKouseiCsvCells),
            { target: 'youki_kousei', label: '容器設置構成' },
          ),
        );
      }

      if (request.target === 'seikyu_jisseki' || request.target === 'both') {
        const seikyuRows = await fetchSeikyuJisseki(request.config, request.filter);
        sqliteDataset.seikyuJisseki = seikyuRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_SEIKYU_JISSEKI_CSV_FILENAME,
            seikyuRows.map(toSeikyuJissekiCsvCells),
            { target: 'seikyu_jisseki', label: '請求実績テーブル' },
          ),
        );
      }

      if (request.target === 'kubun' || request.target === 'both') {
        const kubunRows = await fetchKubun(request.config, request.filter.excludeDeleted);
        sqliteDataset.kubun = kubunRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_KUBUN_CSV_FILENAME,
            kubunRows.map(toKubunCsvCells),
            { target: 'kubun', label: '区分テーブル' },
          ),
        );
      }

      if (request.target === 'hyouji' || request.target === 'both') {
        const hyoujiRows = await fetchHyouji(request.config, request.filter.excludeDeleted);
        sqliteDataset.hyouji = hyoujiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_HYOUJI_CSV_FILENAME,
            hyoujiRows.map(toHyoujiCsvCells),
            { target: 'hyouji', label: '表示テーブル' },
          ),
        );
      }

      if (request.target === 'syouhin' || request.target === 'both') {
        const syouhinRows = await fetchSyouhin(request.config, request.filter.excludeDeleted);
        sqliteDataset.syouhin = syouhinRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_SYOUHIN_CSV_FILENAME,
            syouhinRows.map(toSyouhinCsvCells),
            { target: 'syouhin', label: '商品マスタ' },
          ),
        );
      }

      if (
        request.target === 'nichiji_settei_touyu' ||
        (request.target === 'both' && shouldRunTouyu)
      ) {
        const nichijiTouyuRow = createNichijiSetteiTouyuRow();
        sqliteDataset.nichijiSetteiTouyu = [nichijiTouyuRow];
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_NICHIJI_SETTEI_TOUYU_CSV_FILENAME,
            [toNichijiSetteiTouyuCsvCells(nichijiTouyuRow)],
            { target: 'nichiji_settei_touyu', label: '日次設定_灯油' },
          ),
        );
      }

      if (request.target === 'chiketto' || (request.target === 'both' && shouldRunTouyu)) {
        const chikettoRows = createEmptyChikettoRows();
        sqliteDataset.chiketto = chikettoRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_CHIKETTO_CSV_FILENAME,
            chikettoRows.map(toChikettoCsvCells),
            { target: 'chiketto', label: 'チケットレイアウト' },
          ),
        );
      }

      if (request.target === 'touyu_uriage' || (request.target === 'both' && shouldRunTouyu)) {
        const touyuUriageRows = createEmptyTouyuUriageRows();
        sqliteDataset.touyuUriage = touyuUriageRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_TOUYU_URIAGE_CSV_FILENAME,
            touyuUriageRows.map(toTouyuUriageCsvCells),
            { target: 'touyu_uriage', label: '灯油売上データ' },
          ),
        );
      }

      if (request.target === 'nyukosaki' || (request.target === 'both' && shouldRunTouyu)) {
        const nyukosakiRows = await fetchNyukosaki(request.config);
        sqliteDataset.nyukosaki = nyukosakiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_NYUKOSAKI_CSV_FILENAME,
            nyukosakiRows.map(toNyukosakiCsvCells),
            { target: 'nyukosaki', label: '灯油入庫先情報' },
          ),
        );
      }

      if (request.target === 'nyuko' || (request.target === 'both' && shouldRunTouyu)) {
        const nyukoRows = createEmptyNyukoRows();
        sqliteDataset.nyuko = nyukoRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_NYUKO_CSV_FILENAME,
            nyukoRows.map(toNyukoCsvCells),
            { target: 'nyuko', label: '入庫データ' },
          ),
        );
      }

      if (request.target === 'syouhin_kokyaku' || (request.target === 'both' && shouldRunTouyu)) {
        const syouhinKokyakuRows = await fetchSyouhinKokyaku(request.config);
        sqliteDataset.syouhinKokyaku = syouhinKokyakuRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_SYOUHIN_KOKYAKU_CSV_FILENAME,
            syouhinKokyakuRows.map(toSyouhinKokyakuCsvCells),
            { target: 'syouhin_kokyaku', label: '商品顧客マスタ' },
          ),
        );
      }

      if (request.target === 'tenki' || (request.target === 'both' && shouldRunTouyu)) {
        const tenkiRows = createTenkiRows();
        sqliteDataset.tenki = tenkiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_TENKI_CSV_FILENAME,
            tenkiRows.map(toTenkiCsvCells),
            { target: 'tenki', label: '天気マスタ' },
          ),
        );
      }

      if (
        request.target === 'nichiji_settei_haisou' ||
        (request.target === 'both' && shouldRunHaisou)
      ) {
        const nichijiHaisouRow = createNichijiSetteiHaisouRow();
        sqliteDataset.nichijiSetteiHaisou = [nichijiHaisouRow];
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_NICHIJI_SETTEI_HAISOU_CSV_FILENAME,
            [toNichijiSetteiHaisouCsvCells(nichijiHaisouRow)],
            { target: 'nichiji_settei_haisou', label: '配送日次設定' },
          ),
        );
      }

      if (request.target === 'haisou_yotei' || (request.target === 'both' && shouldRunHaisou)) {
        const haisouYoteiRows = await fetchHaisouYotei(request.config);
        sqliteDataset.haisouYotei = haisouYoteiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_HAISOU_YOTEI_CSV_FILENAME,
            haisouYoteiRows.map(toHaisouYoteiCsvCells),
            { target: 'haisou_yotei', label: '配送予定顧客ファイル' },
          ),
        );
      }

      if (
        request.target === 'haisou_youki_master' ||
        (request.target === 'both' && shouldRunHaisou)
      ) {
        const youkiMasterRows = await fetchHaisouYoukiMaster(request.config);
        sqliteDataset.haisouYoukiMaster = youkiMasterRows;
        items.push(
          await writeTableCsv(
            outputDir,
            HAISOU_YOUKI_MASTER_CSV_FILENAME,
            youkiMasterRows.map(toHaisouYoukiMasterCsvCells),
            { target: 'haisou_youki_master', label: '容器マスタ' },
          ),
        );
      }

      if (
        request.target === 'haisou_youki_setifile' ||
        (request.target === 'both' && shouldRunHaisou)
      ) {
        const youkiSetifileRows = await fetchHaisouYoukiSetifile(request.config);
        sqliteDataset.haisouYoukiSetifile = youkiSetifileRows;
        items.push(
          await writeTableCsv(
            outputDir,
            HAISOU_YOUKI_SETIFILE_CSV_FILENAME,
            youkiSetifileRows.map(toHaisouYoukiSetifileCsvCells),
            { target: 'haisou_youki_setifile', label: '容器設置ファイル' },
          ),
        );
      }

      if (request.target === 'haisou_konkai' || (request.target === 'both' && shouldRunHaisou)) {
        const haisouKonkaiRows = createEmptyHaisouKonkaiRows();
        sqliteDataset.haisouKonkai = haisouKonkaiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            HAISOU_KONKAI_CSV_FILENAME,
            haisouKonkaiRows.map(toHaisouKonkaiCsvCells),
            { target: 'haisou_konkai', label: '配送今回ファイル' },
          ),
        );
      }

      if (request.target === 'haisou_hikitori' || (request.target === 'both' && shouldRunHaisou)) {
        const haisouHikitoriRows = await fetchHaisouHikitori(request.config);
        sqliteDataset.haisouHikitori = haisouHikitoriRows;
        items.push(
          await writeTableCsv(
            outputDir,
            HAISOU_HIKITORI_CSV_FILENAME,
            haisouHikitoriRows.map(toHaisouHikitoriCsvCells),
            { target: 'haisou_hikitori', label: '配送引取容器' },
          ),
        );
      }

      if (request.target === 'haisou_torituke' || (request.target === 'both' && shouldRunHaisou)) {
        const haisouToritukeRows = createEmptyHaisouToritukeRows();
        sqliteDataset.haisouTorituke = haisouToritukeRows;
        items.push(
          await writeTableCsv(
            outputDir,
            HAISOU_TORITUKE_CSV_FILENAME,
            haisouToritukeRows.map(toHaisouToritukeCsvCells),
            { target: 'haisou_torituke', label: '配送取付容器' },
          ),
        );
      }

      if (request.target === 'haisou_rireki' || (request.target === 'both' && shouldRunHaisou)) {
        const haisouRirekiRows = createEmptyHaisouRirekiRows();
        sqliteDataset.haisouRireki = haisouRirekiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_HAISOU_RIREKI_CSV_FILENAME,
            haisouRirekiRows.map(toHaisouRirekiCsvCells),
            { target: 'haisou_rireki', label: '配送履歴' },
          ),
        );
      }

      if (
        request.target === 'haisou_torituke_rireki' ||
        (request.target === 'both' && shouldRunHaisou)
      ) {
        const haisouToritukeRirekiRows = createEmptyHaisouToritukeRirekiRows();
        sqliteDataset.haisouToritukeRireki = haisouToritukeRirekiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_HAISOU_TORITUKE_RIREKI_CSV_FILENAME,
            haisouToritukeRirekiRows.map(toHaisouToritukeRirekiCsvCells),
            { target: 'haisou_torituke_rireki', label: '配送取付履歴' },
          ),
        );
      }

      if (
        request.target === 'haisou_hikitori_rireki' ||
        (request.target === 'both' && shouldRunHaisou)
      ) {
        const haisouHikitoriRirekiRows = createEmptyHaisouHikitoriRirekiRows();
        sqliteDataset.haisouHikitoriRireki = haisouHikitoriRirekiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_HAISOU_HIKITORI_RIREKI_CSV_FILENAME,
            haisouHikitoriRirekiRows.map(toHaisouHikitoriRirekiCsvCells),
            { target: 'haisou_hikitori_rireki', label: '配送引取履歴' },
          ),
        );
      }

      if (
        request.target === 'nichiji_settei_nyukin' ||
        (request.target === 'both' && shouldRunNyukin)
      ) {
        const nichijiNyukinRow = createNichijiSetteiNyukinRow();
        sqliteDataset.nichijiSetteiNyukin = [nichijiNyukinRow];
        items.push(
          await writeTableCsv(
            outputDir,
            MASTER_NICHIJI_SETTEI_NYUKIN_CSV_FILENAME,
            [toNichijiSetteiNyukinCsvCells(nichijiNyukinRow)],
            { target: 'nichiji_settei_nyukin', label: '入金日次設定' },
          ),
        );
      }

      if (request.target === 'nyukin_meisai' || (request.target === 'both' && shouldRunNyukin)) {
        const nyukinMeisaiRows = createEmptyNyukinMeisaiRows();
        sqliteDataset.nyukinMeisai = nyukinMeisaiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_NYUKIN_MEISAI_CSV_FILENAME,
            nyukinMeisaiRows.map(toNyukinMeisaiCsvCells),
            { target: 'nyukin_meisai', label: '今回入金明細ファイル' },
          ),
        );
      }

      if (request.target === 'nyukin_rireki' || (request.target === 'both' && shouldRunNyukin)) {
        const nyukinRirekiRows = createEmptyNyukinRirekiRows();
        sqliteDataset.nyukinRireki = nyukinRirekiRows;
        items.push(
          await writeTableCsv(
            outputDir,
            DATA_NYUKIN_RIREKI_CSV_FILENAME,
            nyukinRirekiRows.map(toNyukinRirekiCsvCells),
            { target: 'nyukin_rireki', label: '入金履歴' },
          ),
        );
      }

      const sqlite =
        request.target === 'both'
          ? await writeReliefSqliteDatabase(outputDir, sqliteDataset)
          : undefined;

      await persistRecentExportSettings(
        outputDir,
        request.filter.excludeDeleted,
        request.hhtMdbPath,
        request.kenshinYoteiOptions,
      );
      return sqlite ? { items, sqlite } : { items };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.SHELL_OPEN_FOLDER, (_event, targetPath: string) =>
    wrapIpc(async () => {
      const normalized = targetPath.trim();
      if (!normalized) {
        throw new Error('フォルダパスが指定されていません。');
      }

      let dirPath = normalized;
      try {
        const stat = await fs.stat(normalized);
        if (stat.isFile()) {
          shell.showItemInFolder(normalized);
          return;
        }
        dirPath = normalized;
      } catch {
        dirPath = path.dirname(normalized);
      }

      const openError = await shell.openPath(dirPath);
      if (openError) {
        throw new Error(`フォルダを開けませんでした: ${openError}`);
      }
    }),
  );

  ipcMain.handle(
    IPC_CHANNELS.TOUYU_ORDER_SEARCH_CUSTOMERS,
    (_event, config: DbConnectionConfig, query: string, field: CustomerSearchField) =>
      wrapIpc(() => searchCustomersForTouyuOrder(config, query, field)),
  );

  ipcMain.handle(IPC_CHANNELS.TOUYU_ORDER_LIST, (_event, config: DbConnectionConfig) =>
    wrapIpc(() => listTouyuOrders(config)),
  );

  ipcMain.handle(
    IPC_CHANNELS.TOUYU_ORDER_CREATE,
    (_event, config: DbConnectionConfig, input: CreateTouyuOrderInput) =>
      wrapIpc(() => createTouyuOrder(config, input)),
  );

  ipcMain.handle(
    IPC_CHANNELS.TOUYU_ORDER_UPDATE,
    (_event, config: DbConnectionConfig, input: UpdateTouyuOrderInput) =>
      wrapIpc(() => updateTouyuOrder(config, input)),
  );

  ipcMain.handle(
    IPC_CHANNELS.TOUYU_ORDER_DELETE,
    (_event, config: DbConnectionConfig, id: number) =>
      wrapIpc(() => deleteTouyuOrder(config, id)),
  );

  ipcMain.handle(IPC_CHANNELS.WIFI_SHARE_START, (_event, filePath: string) =>
    wrapIpc(() => startWifiShareServer(filePath)),
  );

  ipcMain.handle(IPC_CHANNELS.WIFI_SHARE_STOP, () =>
    wrapIpc(() => stopWifiShareServer()),
  );

  ipcMain.handle(IPC_CHANNELS.WIFI_SHARE_STATUS, () =>
    wrapIpc(async () => getWifiShareStatus()),
  );

  ipcMain.handle(IPC_CHANNELS.WIFI_SHARE_SELECT_IP, (_event, ip: string) =>
    wrapIpc(() => selectWifiShareIp(ip)),
  );
}
