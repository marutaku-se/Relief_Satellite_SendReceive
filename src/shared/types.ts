export interface DbConnectionConfig {
  serverRaw: string;
  database: string;
  user: string;
  password: string;
  encrypt: boolean;
  trustServerCertificate: boolean;
  connectionTimeoutMs: number;
  requestTimeoutMs: number;
}

export interface AppSettings {
  db: DbConnectionConfig;
  lastOutputDir: string;
  excludeDeleted: boolean;
  hhtMdbPath: string;
  kenshinYoteiOptions: KenshinYoteiOptions;
}

export const MAX_PREVIEW_ROWS = 500;

export interface CodeRange {
  from: number | null;
  to: number | null;
}

export interface StringRange {
  from: string | null;
  to: string | null;
}

export interface KenshinYearMonthCutoff {
  year: number | null;
  month: number | null;
}

export interface KaisyaFilter {
  codeFrom: number | null;
  codeTo: number | null;
  excludeDeleted: boolean;
}

export interface KenshinYoteiOptions {
  includeHeisen: boolean;
  includeDenpyo: boolean;
  includeHht: boolean;
  includeSyutyu: boolean;
  includeGaibu: boolean;
  includeIppanGas: boolean;
  includeKaniGas: boolean;
  includeJyunroUnset: boolean;
}

export const DEFAULT_KENSHIN_YOTEI_OPTIONS: KenshinYoteiOptions = {
  includeHeisen: false,
  includeDenpyo: false,
  includeHht: false,
  includeSyutyu: false,
  includeGaibu: false,
  includeIppanGas: false,
  includeKaniGas: false,
  includeJyunroUnset: false,
};

export function normalizeKenshinYoteiOptions(
  raw?: Partial<KenshinYoteiOptions> | null,
): KenshinYoteiOptions {
  return {
    includeHeisen:
      typeof raw?.includeHeisen === 'boolean'
        ? raw.includeHeisen
        : DEFAULT_KENSHIN_YOTEI_OPTIONS.includeHeisen,
    includeDenpyo:
      typeof raw?.includeDenpyo === 'boolean'
        ? raw.includeDenpyo
        : DEFAULT_KENSHIN_YOTEI_OPTIONS.includeDenpyo,
    includeHht:
      typeof raw?.includeHht === 'boolean'
        ? raw.includeHht
        : DEFAULT_KENSHIN_YOTEI_OPTIONS.includeHht,
    includeSyutyu:
      typeof raw?.includeSyutyu === 'boolean'
        ? raw.includeSyutyu
        : DEFAULT_KENSHIN_YOTEI_OPTIONS.includeSyutyu,
    includeGaibu:
      typeof raw?.includeGaibu === 'boolean'
        ? raw.includeGaibu
        : DEFAULT_KENSHIN_YOTEI_OPTIONS.includeGaibu,
    includeIppanGas:
      typeof raw?.includeIppanGas === 'boolean'
        ? raw.includeIppanGas
        : DEFAULT_KENSHIN_YOTEI_OPTIONS.includeIppanGas,
    includeKaniGas:
      typeof raw?.includeKaniGas === 'boolean'
        ? raw.includeKaniGas
        : DEFAULT_KENSHIN_YOTEI_OPTIONS.includeKaniGas,
    includeJyunroUnset:
      typeof raw?.includeJyunroUnset === 'boolean'
        ? raw.includeJyunroUnset
        : DEFAULT_KENSHIN_YOTEI_OPTIONS.includeJyunroUnset,
  };
}

export interface CustomerExportFilter {
  kaisyaCode: CodeRange;
  chikuCode: CodeRange;
  kokyakuCode: CodeRange;
  edaBangou: CodeRange;
  haisouCenter: CodeRange;
  tantousyaCode: CodeRange;
  kensinJyunro: StringRange;
  kenshinNengetu: KenshinYearMonthCutoff;
  kensinYoteibi: CodeRange;
  seikyuSimebi: CodeRange;
  excludeDeleted: boolean;
}

export interface MasterKaisyaRow {
  id: number;
  kaisya_code: number | null;
  kaisyamei: string;
  jyusyo1: string;
  jyusyo2: string;
  denwabangou: string;
  tourokubangou: string;
  ryoukinhyou_siyoukaisya: number | null;
}

export interface MasterKokyakuKoyuRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  kokyaku_kana: string;
  kokyaku_kanji: string;
  yubin_bangou1: string;
  yubin_bangou2: string;
  jyusyo1_kanji: string;
  jyusyo2_kanji: string;
  denwa1: string;
  denwa2: string;
  fax: string;
  chizu_bangou: string;
  nyukin_houhou: number;
  seikyu_kubun: number;
  seikyusaki_code: string;
  seikyusaki_mei: string;
  siharaiginkou_code: string;
  siharaisiten_code: string;
  urikake_zandaka: number;
  hikiotoshi_yotei_bi: string;
  hikiotoshi_yotei_kingaku: number;
  hikiotoshi_yotei_kekka: number;
  syouhizeikubun: number;
  syouhizeikubun2: number;
  touyukubun: number;
  mater_bangou: string;
  denpyotenpukubun: number;
  touyugenkinkakekubun: number;
  menzeisuryou: number;
  ido: string;
  keido: string;
}

export interface MasterKokyakuKihonRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  kyoukyu_kubun: number;
  youto_kubun: number;
  sisetsu_kubun: number;
  cyousatenkenhyou_bangou: number;
  hoan_senta: number;
  hoan_tantousya: number;
  hanbaiten_kyori: number;
  daikibo_insyokuten: number;
  kenchiku_kubun: number;
  kensin_tantousya: number;
  haisousenta_kubun: number;
  haisou_tantousya: number;
  kensin_hiduke: string;
  kensin_sisin: number;
  kensin_sisin2: number;
  kensin_sisin3: number;
  kensin_sisin4: number;
  kensin_sisin5: number;
  kensin_syouryou: number;
  kensin_hiatari: number;
  metakirikae_hiduke: string;
  kyumeta_sisin: number;
  sinmeta_sisin: number;
  kyumeta_siyouryou: number;
  mater_kansan: number;
  haiburiddo_kubun: number;
  kaiheisen_kubun: number;
  kaiheisen_hiduke: string;
  kaiheisen_sisin: number;
  ryoukin_no: number;
  keiyaku_tanka1: number;
  kihon_ryoukin: number;
  kensin_jyunro: string;
  haisou_jyunro: string;
  kanigas_kubun: number;
  syutyukanshi_kubun: number;
  haisou_houshiki: number;
  koukan_kubun: number;
  haisou_tantousya_code: number;
  haisou_oya_code: string;
  haisou_kubun: number;
  haisouhyou_insatsu_kubun: number;
  haisou_shiji_kubun: number;
  haisou_hiduke: string;
  haisou_shishin: number;
  haisou_shiyouryou: number;
  haisou_1nichi_siyou: number;
  haisou_yoteibi: string;
  haisou_yosoushishin: number;
  haisou_yosou_1nichi_siyou: number;
  gasukirebi: string;
  gasukire_shishin: number;
}

export interface MasterKinyukikanRow {
  id: number;
  ginkou_code: number;
  siten_code: number;
  kinyukikanmei: string;
}

export interface MasterNichijiSetteiRow {
  id: number;
  hiduke: string;
  tantousya_code: number;
}

export interface MasterNichijiSetteiKenshinRow {
  id: number;
  hiduke: string;
  tantousya_code: number;
  syouhizeiritu1: number;
  syouhizeiritu2: number;
  keikoku_jyougen: number;
  keikoku_kagen: number;
  turisen_jyunbikin: number;
}

export interface MasterKenshinYoteiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  kensin_jyunro: string;
}

export interface MasterKouzaFurikaeRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  rireki_bangou: number;
  nyukin_houhou: number;
  nengetu: string;
  simebi: number;
  ginkou_bangou: number;
  siten_bangou: number;
  yokin_syubetu: number;
  hikiotoshibi: string;
  furikaekekkacode: number;
  seikyu_kingaku: number;
  nyukinsakusei_flg: number;
}

export interface MasterYoukiKouseiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisai_bangou: number;
  settiyouki_youryou: number;
  settiyouki_honsu1: number;
  setti_youryou1: number;
  koukanyouki_honsu1: number;
  koukan_youryou1: number;
  koukanyouki_honsu2: number;
  koukan_youryou2: number;
}

export interface MasterSeikyuJissekiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  seikyu_hiduke: string;
  zenkai_seikyu_kingaku: number;
  konkai_nyukin_kingaku: number;
  konkai_cyousei_kingaku: number;
  konkai_uriage_kingaku: number;
  konkai_syouhizei: number;
  konkai_keiyuzei: number;
}

export interface MasterKubunRow {
  id: number;
  kubun1: number;
  kubun2: number;
  kubun_code: number;
  kubunmei1: string;
  kubunmei2: string;
  kubunmei3: string;
  kubunmei4: string;
}

export interface MasterHyoujiRow {
  id: number;
  hyouji_kubun: number;
  hyouji_code: number;
  hyoujimei1: string;
  hyoujimei2: string;
}

export interface MasterSyouhinRow {
  id: number;
  syouhin_code: string;
  syouhin_kanji: string;
  syouhin_kana: string;
  syouhizeikubun: number;
  syouhizeiritu: number;
  keigenzeiritukubun: number;
  hikazei_tanka: number;
  tani: number;
}

export interface DataKenshinKonkaiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  tantousya: number;
  kensin_hiduke: string;
  kensin_sisin: number;
  kensin_siyouryou: number;
  gasryoukin: number;
  syouhizei: number;
  rease_ryoukin: number;
  rease_syouhizei: number;
  nyukin_hiduke: string;
  nyukin_kingaku: number;
  nebikii_kingaku: number;
  uriage_nebiki: number;
  hoan_tenken1: number;
  hoan_tenken2: number;
  hoan_tenken3: number;
  hoan_tenken4: number;
  hoan_tenken5: number;
  hoan_tenken6: number;
  hoan_tenken7: number;
  hoan_tenken8: number;
  hoan_tenken9: number;
  hoan_tenken10: number;
  hoan_tenken11: number;
  hoan_tenken12: number;
  hoan_tenken13: number;
  hoan_tenken14: number;
  hoan_tenken15: number;
  hoan_tenken16: number;
  hoan_tenken17: number;
  hoan_tenken18: number;
  hoan_tenken19: number;
  hoan_tenken20: number;
  mater_lamp: number;
  ido: string;
  keido: string;
}

export interface MasterKenshinLeaseRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisai_bangou: number;
  syouhinmei: string;
  kingaku: number;
  syouhizei: number;
}

export interface MasterKenshinRyoukinhyouRow {
  id: number;
  kaisya_code: number;
  shiten_code: number;
  syouhin_code: string;
  ryoukin_number: number;
  meisai_number: number;
  sikou_kaisibi: string;
  sikou_syuryou: string;
  kingaku_hasukubun: number;
  kingaku_hasuichi: number;
  syouhizei_hasukubun: number;
  syouhizei_hasuiti: number;
  hasu_housiki: number;
  hanikeisan_flg: number;
  kihon_ryoukin: number;
  setubi_siyouryoukin: number;
  nebiki_ryoukin: number;
  nebiki_ritu: number;
  siyouryou_hani_kaisi: number;
  siyouryou_hani_syuryou: number;
  tanka: number;
  nebiki_tanak: number;
  nebiki_ritu_tanka: number;
}

export interface MasterKenshinKakoRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  hiduke: string;
  sisin: number;
  siyouryou: number;
  ichinichi_siyouryou: number;
}

export interface MasterKensinKaisyaCommentRow {
  id: number;
  kaisya_code: number;
  comment1: string;
  comment2: string;
  comment3: string;
}

export interface MasterKensinRyoukinCommentRow {
  id: number;
  ryoukin_code: number;
  comment1: string;
  comment2: string;
  comment3: string;
}

export interface MasterKensinUriageMeisaiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisai_bangou: number;
  hiduke: string;
  syouhin_code: string;
  syouhin_mei: string;
  kingaku: number;
  syouhizei: number;
  suryou: number;
  syouhizeiritu: number;
  keigenzeiritu: number;
  nyukin_kingaku: number;
  seikyukoushin_hiduke: string;
}

export interface DataKensinRirekiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisai_bangou: number;
  hiduke: string;
  jikoku: string;
  sisin: number;
  siyouryou: number;
  kingaku: number;
  syouhizei: number;
  azukarikin: number;
  nyukin_nebiki: number;
  uriage_nebiki: number;
  oturi: number;
  nyukin_kingaku: number;
  insatsu_flg: number;
}

export interface MasterNichijiSetteiTouyuRow {
  id: number;
  hiduke: string;
  jikoku: string;
  souko_code: number;
  tantousya_code: number;
  tenkou: number;
  yusou1syouhincode: string;
  yusou2syouhincode: string;
  zenjituzaiko1: number;
  zenjituzaiko2: number;
  ukeiregoukeikensu: number;
  ukeiregoukeisuryou: number;
  hanbaigoukeikensu: number;
  hanbaigoukeisuryou: number;
  rorigejizaiko1: number;
  rorigejizaiko2: number;
  zenjiturorimeta: number;
  toujiturorimeta: number;
  zenjitusoukoumeta: number;
  honjitusoukometa: number;
  turisenjyunbikin: number;
  genkinuriagekingaku: number;
  henkin: number;
  nyukin: number;
  syouhinken: number;
  tanmatuno: number;
  rorino: number;
  tikettoa: number;
  tikettoahenkyakukaisi: string;
  tikettoahenkinrato: number;
  tikettob: number;
  tikettobhenkyakukaisi: string;
  tikettobhenkinrato: number;
  tankakirikaesuryo: number;
  genkinsuryotanka1: number;
  genkinsuryotanka2: number;
  genkinaridaka: number;
}

export interface DataChikettoRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisaibangou: number;
  chikettono: string;
  tantoucode: number;
  chikettokubun: number;
  uriagesumikubun: number;
  uriagehiduke: string;
}

export interface DataTouyuUriageRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisaibangou: number;
  denpyoubangou: number;
  uriagehiduke: string;
  uriagejikoku: string;
  uriagetantou: number;
  syouhincode: string;
  tanka: number;
  suryou: number;
  kingaku: number;
  syouhizei: number;
  syouhizeiritu: number;
  keigenzeiritu: number;
  genkinkakekubun: number;
  nyukinkingaku: number;
  furikaekubun: number;
  hikazeitanka: number;
  hikazeikingaku: number;
  chikettoa: number;
  chikettob: number;
  henkin: number;
  azukarikingaku: number;
  turisen: number;
  saikuru: number;
  jikaiyotei: string;
  ido: string;
  keido: string;
  syukkabasyo: number;
  soushinflag: number;
  soushinnichiji: string;
  sakujyoflg: number;
}

export interface MasterNyukosakiRow {
  id: number;
  ukeiresakicd: number;
  ukeiresakimei: string;
}

export interface DataNyukoRow {
  id: number;
  rolinanba: number;
  syouhincode: string;
  hiduke: string;
  meisai: number;
  ukeireno: number;
  ukeiresaki: string;
  ukeiresu: number;
}

export interface MasterSyouhinKokyakuRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  syouhincode: string;
  tanka1: number;
  tanka2: number;
}

export interface MasterTenkiRow {
  id: number;
  tenkicode: number;
  hyoujimei: string;
}

export interface MasterNichijiSetteiHaisouRow {
  id: number;
  hiduke: string;
  tantousya_code: number;
}

export interface MasterHaisouYoteiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  haisou_jyunro: string;
}

export interface HaisouYoukiMasterRow {
  id: number;
  youkisyoyukaisya: number;
  youkibangou: string;
  barcode: string;
  kigou: string;
  bangou: string;
  youryou: number;
  seizounengetu: string;
  saishinKensaNengetu: string;
  jikaiKensaNengetu: string;
}

export interface HaisouYoukiSetifileRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisaibangou: number;
  haisouhiduke: string;
  youkibangou: string;
  kigou: string;
  bangou: string;
}

export interface HaisouKonkaiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  tantou_bangou: number;
  konkai_haisou_hidule: string;
  konkai_haisou_sishin: number;
  konkai_haisou_siyouryou: number;
  hoan_tenken1: number;
  hoan_tenken2: number;
  hoan_tenken3: number;
  hoan_tenken4: number;
  hoan_tenken5: number;
  hoan_tenken6: number;
  hoan_tenken7: number;
  hoan_tenken8: number;
  hoan_tenken9: number;
  hoan_tenken10: number;
  hoan_tenken11: number;
  hoan_tenken12: number;
  hoan_tenken13: number;
  hoan_tenken14: number;
  hoan_tenken15: number;
  hoan_tenken16: number;
  hoan_tenken17: number;
  hoan_tenken18: number;
  hoan_tenken19: number;
  hoan_tenken20: number;
  maikon: number;
  haisousumi_flg: number;
}

export interface HaisouHikitoriRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisai_no: number;
  youki_bangou: string;
  hikitori_flg: number;
}

export interface HaisouToritukeRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisai_no: number;
  youki_bangou: string;
  torituke_flg: number;
}

export interface DataHaisouRirekiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisai_bangou: number;
  hiduke: string;
  jikoku: string;
  sisin: number;
  siyouryou: number;
  insatsu_flg: number;
}

export interface DataHaisouToritukeRirekiRow {
  id: number;
  haisou_rireki_id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisai_bangou: number;
  hiduke: string;
  jikoku: string;
  kigou: string;
  bangou: string;
  youki_bangou: string;
  insatsu_flg: number;
}

export interface DataHaisouHikitoriRirekiRow {
  id: number;
  haisou_rireki_id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisai_bangou: number;
  hiduke: string;
  jikoku: string;
  kigou: string;
  bangou: string;
  youki_bangou: string;
  insatsu_flg: number;
}

export interface MasterNichijiSetteiNyukinRow {
  id: number;
  hiduke: string;
  tantousya_code: number;
}

export interface DataNyukinMeisaiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  meisaibangou: number;
  denpyoubangou: number;
  nyukinhiduke: string;
  nyukinjikoku: string;
  nyukintantou: number;
  nyukinkingaku: number;
  nyukinsyubetu: number;
  azukarikingaku: number;
  tsurisen: number;
  ido: string;
  keido: string;
}

export interface DataNyukinRirekiRow {
  id: number;
  kaisya_code: number;
  chiku_code: number;
  kokyaku_code: number;
  eda_bangou: number;
  nyukinhiduke: string;
  nyukinjikoku: string;
  nyukintantou: number;
  nyukinkingaku: number;
  nyukinsyubetu: number;
  azukarikin: number;
  tsurisen: number;
  ido: string;
  keido: string;
  insatsu_flg: number;
}

export interface DbTestResult {
  ok: boolean;
  message: string;
  databaseName?: string;
  serverVersion?: string;
}

export interface PreviewResult {
  rows: MasterKaisyaRow[];
  totalCount: number;
}

export interface KokyakuKoyuPreviewResult {
  rows: MasterKokyakuKoyuRow[];
  totalCount: number;
}

export interface KokyakuKihonPreviewResult {
  rows: MasterKokyakuKihonRow[];
  totalCount: number;
}

export interface KinyukikanPreviewResult {
  rows: MasterKinyukikanRow[];
  totalCount: number;
}

export interface NichijiSetteiPreviewResult {
  rows: MasterNichijiSetteiRow[];
  totalCount: number;
}

export interface NichijiSetteiKenshinPreviewResult {
  rows: MasterNichijiSetteiKenshinRow[];
  totalCount: number;
}

export interface KenshinYoteiPreviewResult {
  rows: MasterKenshinYoteiRow[];
  totalCount: number;
}

export interface KouzaFurikaePreviewResult {
  rows: MasterKouzaFurikaeRow[];
  totalCount: number;
}

export interface YoukiKouseiPreviewResult {
  rows: MasterYoukiKouseiRow[];
  totalCount: number;
}

export interface SeikyuJissekiPreviewResult {
  rows: MasterSeikyuJissekiRow[];
  totalCount: number;
}

export interface KubunPreviewResult {
  rows: MasterKubunRow[];
  totalCount: number;
}

export interface HyoujiPreviewResult {
  rows: MasterHyoujiRow[];
  totalCount: number;
}

export interface SyouhinPreviewResult {
  rows: MasterSyouhinRow[];
  totalCount: number;
}

export interface KenshinKonkaiPreviewResult {
  rows: DataKenshinKonkaiRow[];
  totalCount: number;
}

export interface KenshinLeasePreviewResult {
  rows: MasterKenshinLeaseRow[];
  totalCount: number;
}

export interface KenshinRyoukinhyouPreviewResult {
  rows: MasterKenshinRyoukinhyouRow[];
  totalCount: number;
}

export interface KenshinKakoPreviewResult {
  rows: MasterKenshinKakoRow[];
  totalCount: number;
}

export interface KensinKaisyaCommentPreviewResult {
  rows: MasterKensinKaisyaCommentRow[];
  totalCount: number;
}

export interface KensinRyoukinCommentPreviewResult {
  rows: MasterKensinRyoukinCommentRow[];
  totalCount: number;
}

export interface KensinUriageMeisaiPreviewResult {
  rows: MasterKensinUriageMeisaiRow[];
  totalCount: number;
}

export interface KensinRirekiPreviewResult {
  rows: DataKensinRirekiRow[];
  totalCount: number;
}

export interface NichijiSetteiTouyuPreviewResult {
  rows: MasterNichijiSetteiTouyuRow[];
  totalCount: number;
}

export interface ChikettoPreviewResult {
  rows: DataChikettoRow[];
  totalCount: number;
}

export interface TouyuUriagePreviewResult {
  rows: DataTouyuUriageRow[];
  totalCount: number;
}

export interface NyukosakiPreviewResult {
  rows: MasterNyukosakiRow[];
  totalCount: number;
}

export interface NyukoPreviewResult {
  rows: DataNyukoRow[];
  totalCount: number;
}

export interface SyouhinKokyakuPreviewResult {
  rows: MasterSyouhinKokyakuRow[];
  totalCount: number;
}

export interface TenkiPreviewResult {
  rows: MasterTenkiRow[];
  totalCount: number;
}

export interface NichijiSetteiHaisouPreviewResult {
  rows: MasterNichijiSetteiHaisouRow[];
  totalCount: number;
}

export interface HaisouYoteiPreviewResult {
  rows: MasterHaisouYoteiRow[];
  totalCount: number;
}

export interface HaisouYoukiMasterPreviewResult {
  rows: HaisouYoukiMasterRow[];
  totalCount: number;
}

export interface HaisouYoukiSetifilePreviewResult {
  rows: HaisouYoukiSetifileRow[];
  totalCount: number;
}

export interface HaisouKonkaiPreviewResult {
  rows: HaisouKonkaiRow[];
  totalCount: number;
}

export interface HaisouHikitoriPreviewResult {
  rows: HaisouHikitoriRow[];
  totalCount: number;
}

export interface HaisouToritukePreviewResult {
  rows: HaisouToritukeRow[];
  totalCount: number;
}

export interface HaisouRirekiPreviewResult {
  rows: DataHaisouRirekiRow[];
  totalCount: number;
}

export interface HaisouToritukeRirekiPreviewResult {
  rows: DataHaisouToritukeRirekiRow[];
  totalCount: number;
}

export interface HaisouHikitoriRirekiPreviewResult {
  rows: DataHaisouHikitoriRirekiRow[];
  totalCount: number;
}

export interface NichijiSetteiNyukinPreviewResult {
  rows: MasterNichijiSetteiNyukinRow[];
  totalCount: number;
}

export interface NyukinMeisaiPreviewResult {
  rows: DataNyukinMeisaiRow[];
  totalCount: number;
}

export interface NyukinRirekiPreviewResult {
  rows: DataNyukinRirekiRow[];
  totalCount: number;
}

export interface ExportCsvRequest {
  config: DbConnectionConfig;
  filter: KaisyaFilter;
  outputDir: string;
}

export type SingleExportTarget =
  | 'kaisya'
  | 'kokyaku_koyu'
  | 'kokyaku_kihon'
  | 'kinyukikan'
  | 'nichiji_settei'
  | 'nichiji_settei_kenshin'
  | 'kenshin_yotei'
  | 'kenshin_konkai'
  | 'kenshin_lease'
  | 'kenshin_ryoukinhyou'
  | 'kenshin_kako'
  | 'kensin_kaisya_comment'
  | 'kensin_ryoukin_comment'
  | 'kensin_uriage_meisai'
  | 'kensin_rireki'
  | 'nichiji_settei_touyu'
  | 'chiketto'
  | 'touyu_uriage'
  | 'nyukosaki'
  | 'nyuko'
  | 'syouhin_kokyaku'
  | 'tenki'
  | 'nichiji_settei_haisou'
  | 'haisou_yotei'
  | 'haisou_youki_master'
  | 'haisou_youki_setifile'
  | 'haisou_konkai'
  | 'haisou_hikitori'
  | 'haisou_torituke'
  | 'haisou_rireki'
  | 'haisou_torituke_rireki'
  | 'haisou_hikitori_rireki'
  | 'nichiji_settei_nyukin'
  | 'nyukin_meisai'
  | 'nyukin_rireki'
  | 'kouza_furikae'
  | 'youki_kousei'
  | 'seikyu_jisseki'
  | 'kubun'
  | 'hyouji'
  | 'syouhin';

export type ExportTarget = SingleExportTarget | 'both';

export interface BatchExportRequest {
  config: DbConnectionConfig;
  filter: CustomerExportFilter;
  outputDir: string;
  target: ExportTarget;
  executeKenshin?: boolean;
  executeTouyu?: boolean;
  executeHaisou?: boolean;
  executeNyukin?: boolean;
  kenshinYoteiOptions?: KenshinYoteiOptions;
  hhtMdbPath?: string;
}

export interface ExportResult {
  filePath: string;
  rowCount: number;
  byteSize: number;
  exportedAt: string;
}

export interface BatchExportResultItem extends ExportResult {
  target: SingleExportTarget;
  label: string;
  fileName: string;
}

export interface SqliteExportResult {
  filePath: string;
  fileName: string;
  tableCount: number;
  totalRowCount: number;
  byteSize: number;
  exportedAt: string;
}

export interface BatchExportResult {
  items: BatchExportResultItem[];
  sqlite?: SqliteExportResult;
}

export type IpcResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export type CustomerSearchField = 'all' | 'code' | 'kanji' | 'kana' | 'phone' | 'address';

export interface CustomerSearchHit {
  kaisyaCode: number;
  chikuCode: number;
  kokyakuCode: number;
  edaBangou: number;
  kokyakuKanji: string;
  kokyakuKana: string;
  phone1: string;
  phone2: string;
  address1: string;
  address2: string;
  tankCapacityL: number | null;
}

export type TouyuFuelMethod = 'home_full' | 'home_liter' | 'poly';
export type TouyuOrderChannel = '電話' | '窓口';
export type TouyuOrderStatus = '受付済' | '配達中' | '完了';

export interface TouyuOrderRecord {
  id: number;
  orderNumber: string;
  kaisyaCode: number;
  chikuCode: number | null;
  kokyakuCode: number | null;
  edaBangou: number | null;
  receivedAt: string;
  orderDate: string;
  seq: number;
  channel: TouyuOrderChannel;
  customerName: string;
  customerKana: string;
  phone: string;
  address: string;
  area: string;
  fuelMethod: TouyuFuelMethod;
  estimatedLiters: number | null;
  specifiedLiters: number | null;
  polyCanSizeL: number | null;
  polyCanCount: number | null;
  totalLiters: number;
  preferredDate: string;
  preferredTimeSlot: string;
  memo: string;
  status: TouyuOrderStatus;
  assignedTruck: string;
}

export interface CreateTouyuOrderInput {
  kaisyaCode: number;
  chikuCode: number | null;
  kokyakuCode: number | null;
  edaBangou: number | null;
  channel: TouyuOrderChannel;
  customerName: string;
  customerKana: string;
  phone: string;
  address: string;
  area: string;
  fuelMethod: TouyuFuelMethod;
  estimatedLiters: number | null;
  specifiedLiters: number | null;
  polyCanSizeL: number | null;
  polyCanCount: number | null;
  preferredDate: string;
  preferredTimeSlot: string;
  memo: string;
}

export interface UpdateTouyuOrderInput {
  id: number;
  status?: TouyuOrderStatus;
  assignedTruck?: string;
}

export interface NetworkInterfaceOption {
  name: string;
  address: string;
}

export interface WifiShareStatus {
  running: boolean;
  filePath: string | null;
  fileName: string | null;
  byteSize: number | null;
  port: number | null;
  selectedIp: string | null;
  interfaces: NetworkInterfaceOption[];
  url: string | null;
  qrDataUrl: string | null;
  startedAt: string | null;
}
