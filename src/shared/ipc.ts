import type {
  AppSettings,
  BatchExportRequest,
  BatchExportResult,
  ChikettoPreviewResult,
  CreateTouyuOrderInput,
  CustomerExportFilter,
  CustomerSearchField,
  CustomerSearchHit,
  DbConnectionConfig,
  DbTestResult,
  ExportCsvRequest,
  ExportResult,
  HaisouHikitoriPreviewResult,
  HaisouHikitoriRirekiPreviewResult,
  HaisouKonkaiPreviewResult,
  HaisouRirekiPreviewResult,
  HaisouToritukePreviewResult,
  HaisouToritukeRirekiPreviewResult,
  HaisouYoteiPreviewResult,
  HaisouYoukiMasterPreviewResult,
  HaisouYoukiSetifilePreviewResult,
  HyoujiPreviewResult,
  IpcResult,
  KaisyaFilter,
  KenshinKakoPreviewResult,
  KenshinKonkaiPreviewResult,
  KenshinLeasePreviewResult,
  KenshinRyoukinhyouPreviewResult,
  KenshinYoteiOptions,
  KenshinYoteiPreviewResult,
  KensinKaisyaCommentPreviewResult,
  KensinRirekiPreviewResult,
  KensinRyoukinCommentPreviewResult,
  KensinUriageMeisaiPreviewResult,
  KinyukikanPreviewResult,
  KokyakuKihonPreviewResult,
  KokyakuKoyuPreviewResult,
  KouzaFurikaePreviewResult,
  KubunPreviewResult,
  NichijiSetteiHaisouPreviewResult,
  NichijiSetteiKenshinPreviewResult,
  NichijiSetteiNyukinPreviewResult,
  NichijiSetteiPreviewResult,
  NichijiSetteiTouyuPreviewResult,
  NyukoPreviewResult,
  NyukinMeisaiPreviewResult,
  NyukinRirekiPreviewResult,
  NyukosakiPreviewResult,
  PreviewResult,
  SeikyuJissekiPreviewResult,
  SyouhinKokyakuPreviewResult,
  SyouhinPreviewResult,
  TenkiPreviewResult,
  TouyuOrderRecord,
  TouyuUriagePreviewResult,
  UpdateTouyuOrderInput,
  WifiShareStatus,
  YoukiKouseiPreviewResult,
} from './types';

export const IPC_CHANNELS = {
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
} as const;

export interface MessageBoxOptions {
  title?: string;
  message: string;
  detail?: string;
  type?: 'info' | 'warning' | 'error';
}

export interface ElectronAPI {
  loadConfig: () => Promise<IpcResult<AppSettings>>;
  saveConfig: (settings: AppSettings) => Promise<IpcResult<AppSettings>>;
  testConnection: (config: DbConnectionConfig) => Promise<IpcResult<DbTestResult>>;
  previewKaisya: (
    config: DbConnectionConfig,
    filter: KaisyaFilter,
  ) => Promise<IpcResult<PreviewResult>>;
  previewKokyakuKoyu: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
  ) => Promise<IpcResult<KokyakuKoyuPreviewResult>>;
  previewKokyakuKihon: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
  ) => Promise<IpcResult<KokyakuKihonPreviewResult>>;
  previewKinyukikan: (
    config: DbConnectionConfig,
    excludeDeleted: boolean,
  ) => Promise<IpcResult<KinyukikanPreviewResult>>;
  previewNichijiSettei: () => Promise<IpcResult<NichijiSetteiPreviewResult>>;
  previewNichijiSetteiKenshin: (
    config: DbConnectionConfig,
  ) => Promise<IpcResult<NichijiSetteiKenshinPreviewResult>>;
  previewKenshinYotei: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
    options: KenshinYoteiOptions,
  ) => Promise<IpcResult<KenshinYoteiPreviewResult>>;
  previewKouzaFurikae: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
  ) => Promise<IpcResult<KouzaFurikaePreviewResult>>;
  previewYoukiKousei: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
  ) => Promise<IpcResult<YoukiKouseiPreviewResult>>;
  previewSeikyuJisseki: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
  ) => Promise<IpcResult<SeikyuJissekiPreviewResult>>;
  previewKubun: (
    config: DbConnectionConfig,
    excludeDeleted: boolean,
  ) => Promise<IpcResult<KubunPreviewResult>>;
  previewHyouji: (
    config: DbConnectionConfig,
    excludeDeleted: boolean,
  ) => Promise<IpcResult<HyoujiPreviewResult>>;
  previewSyouhin: (
    config: DbConnectionConfig,
    excludeDeleted: boolean,
  ) => Promise<IpcResult<SyouhinPreviewResult>>;
  previewKenshinKonkai: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
    options: KenshinYoteiOptions,
  ) => Promise<IpcResult<KenshinKonkaiPreviewResult>>;
  previewKenshinLease: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
  ) => Promise<IpcResult<KenshinLeasePreviewResult>>;
  previewKenshinRyoukinhyou: (
    config: DbConnectionConfig,
  ) => Promise<IpcResult<KenshinRyoukinhyouPreviewResult>>;
  previewKenshinKako: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
  ) => Promise<IpcResult<KenshinKakoPreviewResult>>;
  previewKensinKaisyaComment: (
    hhtMdbPath: string,
  ) => Promise<IpcResult<KensinKaisyaCommentPreviewResult>>;
  previewKensinRyoukinComment: (
    hhtMdbPath: string,
  ) => Promise<IpcResult<KensinRyoukinCommentPreviewResult>>;
  previewKensinUriageMeisai: (
    config: DbConnectionConfig,
    filter: CustomerExportFilter,
  ) => Promise<IpcResult<KensinUriageMeisaiPreviewResult>>;
  previewKensinRireki: () => Promise<IpcResult<KensinRirekiPreviewResult>>;
  previewNichijiSetteiTouyu: () => Promise<IpcResult<NichijiSetteiTouyuPreviewResult>>;
  previewChiketto: () => Promise<IpcResult<ChikettoPreviewResult>>;
  previewTouyuUriage: () => Promise<IpcResult<TouyuUriagePreviewResult>>;
  previewNyukosaki: (config: DbConnectionConfig) => Promise<IpcResult<NyukosakiPreviewResult>>;
  previewNyuko: () => Promise<IpcResult<NyukoPreviewResult>>;
  previewSyouhinKokyaku: (
    config: DbConnectionConfig,
  ) => Promise<IpcResult<SyouhinKokyakuPreviewResult>>;
  previewTenki: () => Promise<IpcResult<TenkiPreviewResult>>;
  previewNichijiSetteiHaisou: () => Promise<IpcResult<NichijiSetteiHaisouPreviewResult>>;
  previewHaisouYotei: (
    config: DbConnectionConfig,
  ) => Promise<IpcResult<HaisouYoteiPreviewResult>>;
  previewHaisouYoukiMaster: (
    config: DbConnectionConfig,
  ) => Promise<IpcResult<HaisouYoukiMasterPreviewResult>>;
  previewHaisouYoukiSetifile: (
    config: DbConnectionConfig,
  ) => Promise<IpcResult<HaisouYoukiSetifilePreviewResult>>;
  previewHaisouKonkai: () => Promise<IpcResult<HaisouKonkaiPreviewResult>>;
  previewHaisouHikitori: (
    config: DbConnectionConfig,
  ) => Promise<IpcResult<HaisouHikitoriPreviewResult>>;
  previewHaisouTorituke: () => Promise<IpcResult<HaisouToritukePreviewResult>>;
  previewHaisouRireki: () => Promise<IpcResult<HaisouRirekiPreviewResult>>;
  previewHaisouToritukeRireki: () => Promise<IpcResult<HaisouToritukeRirekiPreviewResult>>;
  previewHaisouHikitoriRireki: () => Promise<IpcResult<HaisouHikitoriRirekiPreviewResult>>;
  previewNichijiSetteiNyukin: () => Promise<IpcResult<NichijiSetteiNyukinPreviewResult>>;
  previewNyukinMeisai: () => Promise<IpcResult<NyukinMeisaiPreviewResult>>;
  previewNyukinRireki: () => Promise<IpcResult<NyukinRirekiPreviewResult>>;
  selectOutputFolder: (initialDir?: string) => Promise<IpcResult<string | null>>;
  selectMdbFile: (initialPath?: string) => Promise<IpcResult<string | null>>;
  showMessageBox: (options: MessageBoxOptions) => Promise<IpcResult<void>>;
  exportKaisyaCsv: (request: ExportCsvRequest) => Promise<IpcResult<ExportResult>>;
  exportDataCsv: (request: BatchExportRequest) => Promise<IpcResult<BatchExportResult>>;
  openFolder: (targetPath: string) => Promise<IpcResult<void>>;
  searchCustomersForTouyuOrder: (
    config: DbConnectionConfig,
    query: string,
    field: CustomerSearchField,
  ) => Promise<IpcResult<CustomerSearchHit[]>>;
  listTouyuOrders: (config: DbConnectionConfig) => Promise<IpcResult<TouyuOrderRecord[]>>;
  createTouyuOrder: (
    config: DbConnectionConfig,
    input: CreateTouyuOrderInput,
  ) => Promise<IpcResult<TouyuOrderRecord>>;
  updateTouyuOrder: (
    config: DbConnectionConfig,
    input: UpdateTouyuOrderInput,
  ) => Promise<IpcResult<TouyuOrderRecord>>;
  deleteTouyuOrder: (config: DbConnectionConfig, id: number) => Promise<IpcResult<void>>;
  startWifiShare: (filePath: string) => Promise<IpcResult<WifiShareStatus>>;
  stopWifiShare: () => Promise<IpcResult<WifiShareStatus>>;
  getWifiShareStatus: () => Promise<IpcResult<WifiShareStatus>>;
  selectWifiShareIp: (ip: string) => Promise<IpcResult<WifiShareStatus>>;
}
