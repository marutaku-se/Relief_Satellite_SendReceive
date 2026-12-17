import { contextBridge, ipcRenderer } from 'electron';
import type { ElectronAPI, IPC_CHANNELS } from '../shared/ipc';

// Electron の sandbox: true 環境では preload からローカルの相対モジュールを require できないため、
// 型のみを参照してランタイムの相対 require を発生させない。
const CHANNELS: typeof IPC_CHANNELS = {
  CONFIG_LOAD: 'config:load',
  CONFIG_SAVE: 'config:save',
  DB_TEST: 'db:test',
  KAISYA_PREVIEW: 'kaisya:preview',
  KOKYAKU_KOYU_PREVIEW: 'kokyakuKoyu:preview',
  KOKYAKU_KIHON_PREVIEW: 'kokyakuKihon:preview',
  KINYUKIKAN_PREVIEW: 'kinyukikan:preview',
  NICHIJI_SETTEI_PREVIEW: 'nichijiSettei:preview',
  NICHIJI_SETTEI_KENSHIN_PREVIEW: 'nichijiSetteiKenshin:preview',
  KENSHIN_YOTEI_PREVIEW: 'kenshinYotei:preview',
  KOUZA_FURIKAE_PREVIEW: 'kouzaFurikae:preview',
  YOUKI_KOUSEI_PREVIEW: 'youkiKousei:preview',
  SEIKYU_JISSEKI_PREVIEW: 'seikyuJisseki:preview',
  KUBUN_PREVIEW: 'kubun:preview',
  HYOUJI_PREVIEW: 'hyouji:preview',
  SYOUHIN_PREVIEW: 'syouhin:preview',
  KENSHIN_KONKAI_PREVIEW: 'kenshinKonkai:preview',
  KENSHIN_LEASE_PREVIEW: 'kenshinLease:preview',
  KENSHIN_RYOUKINHYOU_PREVIEW: 'kenshinRyoukinhyou:preview',
  KENSHIN_KAKO_PREVIEW: 'kenshinKako:preview',
  KENSIN_KAISYA_COMMENT_PREVIEW: 'kensinKaisyaComment:preview',
  KENSIN_RYOUKIN_COMMENT_PREVIEW: 'kensinRyoukinComment:preview',
  KENSIN_URIAGE_MEISAI_PREVIEW: 'kensinUriageMeisai:preview',
  KENSIN_RIREKI_PREVIEW: 'kensinRireki:preview',
  NICHIJI_SETTEI_TOUYU_PREVIEW: 'nichijiSetteiTouyu:preview',
  CHIKETTO_PREVIEW: 'chiketto:preview',
  TOUYU_URIAGE_PREVIEW: 'touyuUriage:preview',
  NYUKOSAKI_PREVIEW: 'nyukosaki:preview',
  NYUKO_PREVIEW: 'nyuko:preview',
  SYOUHIN_KOKYAKU_PREVIEW: 'syouhinKokyaku:preview',
  TENKI_PREVIEW: 'tenki:preview',
  NICHIJI_SETTEI_HAISOU_PREVIEW: 'nichijiSetteiHaisou:preview',
  HAISOU_YOTEI_PREVIEW: 'haisouYotei:preview',
  HAISOU_YOUKI_MASTER_PREVIEW: 'haisouYoukiMaster:preview',
  HAISOU_YOUKI_SETIFILE_PREVIEW: 'haisouYoukiSetifile:preview',
  HAISOU_KONKAI_PREVIEW: 'haisouKonkai:preview',
  HAISOU_HIKITORI_PREVIEW: 'haisouHikitori:preview',
  HAISOU_TORITUKE_PREVIEW: 'haisouTorituke:preview',
  HAISOU_RIREKI_PREVIEW: 'haisouRireki:preview',
  HAISOU_TORITUKE_RIREKI_PREVIEW: 'haisouToritukeRireki:preview',
  HAISOU_HIKITORI_RIREKI_PREVIEW: 'haisouHikitoriRireki:preview',
  NICHIJI_SETTEI_NYUKIN_PREVIEW: 'nichijiSetteiNyukin:preview',
  NYUKIN_MEISAI_PREVIEW: 'nyukinMeisai:preview',
  NYUKIN_RIREKI_PREVIEW: 'nyukinRireki:preview',
  DIALOG_SELECT_FOLDER: 'dialog:selectFolder',
  DIALOG_SELECT_MDB_FILE: 'dialog:selectMdbFile',
  DIALOG_SHOW_MESSAGE: 'dialog:showMessage',
  KAISYA_EXPORT_CSV: 'kaisya:exportCsv',
  DATA_EXPORT_CSV: 'data:exportCsv',
  SHELL_OPEN_FOLDER: 'shell:openFolder',
  TOUYU_ORDER_SEARCH_CUSTOMERS: 'touyuOrder:searchCustomers',
  TOUYU_ORDER_LIST: 'touyuOrder:list',
  TOUYU_ORDER_CREATE: 'touyuOrder:create',
  TOUYU_ORDER_UPDATE: 'touyuOrder:update',
  TOUYU_ORDER_DELETE: 'touyuOrder:delete',
  WIFI_SHARE_START: 'wifiShare:start',
  WIFI_SHARE_STOP: 'wifiShare:stop',
  WIFI_SHARE_STATUS: 'wifiShare:status',
  WIFI_SHARE_SELECT_IP: 'wifiShare:selectIp',
};

const api: ElectronAPI = {
  loadConfig: () => ipcRenderer.invoke(CHANNELS.CONFIG_LOAD),
  saveConfig: (settings) => ipcRenderer.invoke(CHANNELS.CONFIG_SAVE, settings),
  testConnection: (config) => ipcRenderer.invoke(CHANNELS.DB_TEST, config),
  previewKaisya: (config, filter) =>
    ipcRenderer.invoke(CHANNELS.KAISYA_PREVIEW, config, filter),
  previewKokyakuKoyu: (config, filter) =>
    ipcRenderer.invoke(CHANNELS.KOKYAKU_KOYU_PREVIEW, config, filter),
  previewKokyakuKihon: (config, filter) =>
    ipcRenderer.invoke(CHANNELS.KOKYAKU_KIHON_PREVIEW, config, filter),
  previewKinyukikan: (config, excludeDeleted) =>
    ipcRenderer.invoke(CHANNELS.KINYUKIKAN_PREVIEW, config, excludeDeleted),
  previewNichijiSettei: () => ipcRenderer.invoke(CHANNELS.NICHIJI_SETTEI_PREVIEW),
  previewNichijiSetteiKenshin: (config) =>
    ipcRenderer.invoke(CHANNELS.NICHIJI_SETTEI_KENSHIN_PREVIEW, config),
  previewKenshinYotei: (config, filter, options) =>
    ipcRenderer.invoke(CHANNELS.KENSHIN_YOTEI_PREVIEW, config, filter, options),
  previewKouzaFurikae: (config, filter) =>
    ipcRenderer.invoke(CHANNELS.KOUZA_FURIKAE_PREVIEW, config, filter),
  previewYoukiKousei: (config, filter) =>
    ipcRenderer.invoke(CHANNELS.YOUKI_KOUSEI_PREVIEW, config, filter),
  previewSeikyuJisseki: (config, filter) =>
    ipcRenderer.invoke(CHANNELS.SEIKYU_JISSEKI_PREVIEW, config, filter),
  previewKubun: (config, excludeDeleted) =>
    ipcRenderer.invoke(CHANNELS.KUBUN_PREVIEW, config, excludeDeleted),
  previewHyouji: (config, excludeDeleted) =>
    ipcRenderer.invoke(CHANNELS.HYOUJI_PREVIEW, config, excludeDeleted),
  previewSyouhin: (config, excludeDeleted) =>
    ipcRenderer.invoke(CHANNELS.SYOUHIN_PREVIEW, config, excludeDeleted),
  previewKenshinKonkai: (config, filter, options) =>
    ipcRenderer.invoke(CHANNELS.KENSHIN_KONKAI_PREVIEW, config, filter, options),
  previewKenshinLease: (config, filter) =>
    ipcRenderer.invoke(CHANNELS.KENSHIN_LEASE_PREVIEW, config, filter),
  previewKenshinRyoukinhyou: (config) =>
    ipcRenderer.invoke(CHANNELS.KENSHIN_RYOUKINHYOU_PREVIEW, config),
  previewKenshinKako: (config, filter) =>
    ipcRenderer.invoke(CHANNELS.KENSHIN_KAKO_PREVIEW, config, filter),
  previewKensinKaisyaComment: (hhtMdbPath) =>
    ipcRenderer.invoke(CHANNELS.KENSIN_KAISYA_COMMENT_PREVIEW, hhtMdbPath),
  previewKensinRyoukinComment: (hhtMdbPath) =>
    ipcRenderer.invoke(CHANNELS.KENSIN_RYOUKIN_COMMENT_PREVIEW, hhtMdbPath),
  previewKensinUriageMeisai: (config, filter) =>
    ipcRenderer.invoke(CHANNELS.KENSIN_URIAGE_MEISAI_PREVIEW, config, filter),
  previewKensinRireki: () => ipcRenderer.invoke(CHANNELS.KENSIN_RIREKI_PREVIEW),
  previewNichijiSetteiTouyu: () => ipcRenderer.invoke(CHANNELS.NICHIJI_SETTEI_TOUYU_PREVIEW),
  previewChiketto: () => ipcRenderer.invoke(CHANNELS.CHIKETTO_PREVIEW),
  previewTouyuUriage: () => ipcRenderer.invoke(CHANNELS.TOUYU_URIAGE_PREVIEW),
  previewNyukosaki: (config) => ipcRenderer.invoke(CHANNELS.NYUKOSAKI_PREVIEW, config),
  previewNyuko: () => ipcRenderer.invoke(CHANNELS.NYUKO_PREVIEW),
  previewSyouhinKokyaku: (config) => ipcRenderer.invoke(CHANNELS.SYOUHIN_KOKYAKU_PREVIEW, config),
  previewTenki: () => ipcRenderer.invoke(CHANNELS.TENKI_PREVIEW),
  previewNichijiSetteiHaisou: () => ipcRenderer.invoke(CHANNELS.NICHIJI_SETTEI_HAISOU_PREVIEW),
  previewHaisouYotei: (config) => ipcRenderer.invoke(CHANNELS.HAISOU_YOTEI_PREVIEW, config),
  previewHaisouYoukiMaster: (config) =>
    ipcRenderer.invoke(CHANNELS.HAISOU_YOUKI_MASTER_PREVIEW, config),
  previewHaisouYoukiSetifile: (config) =>
    ipcRenderer.invoke(CHANNELS.HAISOU_YOUKI_SETIFILE_PREVIEW, config),
  previewHaisouKonkai: () => ipcRenderer.invoke(CHANNELS.HAISOU_KONKAI_PREVIEW),
  previewHaisouHikitori: (config) => ipcRenderer.invoke(CHANNELS.HAISOU_HIKITORI_PREVIEW, config),
  previewHaisouTorituke: () => ipcRenderer.invoke(CHANNELS.HAISOU_TORITUKE_PREVIEW),
  previewHaisouRireki: () => ipcRenderer.invoke(CHANNELS.HAISOU_RIREKI_PREVIEW),
  previewHaisouToritukeRireki: () =>
    ipcRenderer.invoke(CHANNELS.HAISOU_TORITUKE_RIREKI_PREVIEW),
  previewHaisouHikitoriRireki: () =>
    ipcRenderer.invoke(CHANNELS.HAISOU_HIKITORI_RIREKI_PREVIEW),
  previewNichijiSetteiNyukin: () => ipcRenderer.invoke(CHANNELS.NICHIJI_SETTEI_NYUKIN_PREVIEW),
  previewNyukinMeisai: () => ipcRenderer.invoke(CHANNELS.NYUKIN_MEISAI_PREVIEW),
  previewNyukinRireki: () => ipcRenderer.invoke(CHANNELS.NYUKIN_RIREKI_PREVIEW),
  selectOutputFolder: (initialDir) =>
    ipcRenderer.invoke(CHANNELS.DIALOG_SELECT_FOLDER, initialDir),
  selectMdbFile: (initialPath) =>
    ipcRenderer.invoke(CHANNELS.DIALOG_SELECT_MDB_FILE, initialPath),
  showMessageBox: (options) =>
    ipcRenderer.invoke(CHANNELS.DIALOG_SHOW_MESSAGE, options),
  exportKaisyaCsv: (request) => ipcRenderer.invoke(CHANNELS.KAISYA_EXPORT_CSV, request),
  exportDataCsv: (request) => ipcRenderer.invoke(CHANNELS.DATA_EXPORT_CSV, request),
  openFolder: (targetPath) => ipcRenderer.invoke(CHANNELS.SHELL_OPEN_FOLDER, targetPath),
  searchCustomersForTouyuOrder: (config, query, field) =>
    ipcRenderer.invoke(CHANNELS.TOUYU_ORDER_SEARCH_CUSTOMERS, config, query, field),
  listTouyuOrders: (config) => ipcRenderer.invoke(CHANNELS.TOUYU_ORDER_LIST, config),
  createTouyuOrder: (config, input) =>
    ipcRenderer.invoke(CHANNELS.TOUYU_ORDER_CREATE, config, input),
  updateTouyuOrder: (config, input) =>
    ipcRenderer.invoke(CHANNELS.TOUYU_ORDER_UPDATE, config, input),
  deleteTouyuOrder: (config, id) => ipcRenderer.invoke(CHANNELS.TOUYU_ORDER_DELETE, config, id),
  startWifiShare: (filePath) => ipcRenderer.invoke(CHANNELS.WIFI_SHARE_START, filePath),
  stopWifiShare: () => ipcRenderer.invoke(CHANNELS.WIFI_SHARE_STOP),
  getWifiShareStatus: () => ipcRenderer.invoke(CHANNELS.WIFI_SHARE_STATUS),
  selectWifiShareIp: (ip) => ipcRenderer.invoke(CHANNELS.WIFI_SHARE_SELECT_IP, ip),
};

contextBridge.exposeInMainWorld('electronAPI', api);
