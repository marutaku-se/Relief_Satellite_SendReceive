import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useMemo, useState } from 'react';
import {
  MAX_PREVIEW_ROWS,
  type CodeRange,
  type CustomerExportFilter,
  type DataChikettoRow,
  type DataHaisouHikitoriRirekiRow,
  type DataHaisouRirekiRow,
  type DataHaisouToritukeRirekiRow,
  type DataKenshinKonkaiRow,
  type DataKensinRirekiRow,
  type DataNyukoRow,
  type DataNyukinMeisaiRow,
  type DataNyukinRirekiRow,
  type DataTouyuUriageRow,
  type DbConnectionConfig,
  type HaisouHikitoriPreviewResult,
  type HaisouHikitoriRirekiPreviewResult,
  type HaisouHikitoriRow,
  type HaisouKonkaiPreviewResult,
  type HaisouKonkaiRow,
  type HaisouRirekiPreviewResult,
  type HaisouToritukePreviewResult,
  type HaisouToritukeRirekiPreviewResult,
  type HaisouToritukeRow,
  type HaisouYoteiPreviewResult,
  type HaisouYoukiMasterPreviewResult,
  type HaisouYoukiMasterRow,
  type HaisouYoukiSetifilePreviewResult,
  type HaisouYoukiSetifileRow,
  type HyoujiPreviewResult,
  type KenshinKakoPreviewResult,
  type KenshinKonkaiPreviewResult,
  type KenshinLeasePreviewResult,
  type KenshinRyoukinhyouPreviewResult,
  type KenshinYearMonthCutoff,
  type KenshinYoteiOptions,
  type KenshinYoteiPreviewResult,
  type KensinKaisyaCommentPreviewResult,
  type KensinRirekiPreviewResult,
  type KensinRyoukinCommentPreviewResult,
  type KensinUriageMeisaiPreviewResult,
  type KinyukikanPreviewResult,
  type KokyakuKihonPreviewResult,
  type KokyakuKoyuPreviewResult,
  type KouzaFurikaePreviewResult,
  type KubunPreviewResult,
  type MasterHaisouYoteiRow,
  type MasterHyoujiRow,
  type MasterKaisyaRow,
  type MasterKenshinKakoRow,
  type MasterKenshinLeaseRow,
  type MasterKenshinRyoukinhyouRow,
  type MasterKenshinYoteiRow,
  type MasterKensinKaisyaCommentRow,
  type MasterKensinRyoukinCommentRow,
  type MasterKensinUriageMeisaiRow,
  type MasterKinyukikanRow,
  type MasterKokyakuKihonRow,
  type MasterKokyakuKoyuRow,
  type MasterKouzaFurikaeRow,
  type MasterKubunRow,
  type MasterNichijiSetteiHaisouRow,
  type MasterNichijiSetteiKenshinRow,
  type MasterNichijiSetteiNyukinRow,
  type MasterNichijiSetteiRow,
  type MasterNichijiSetteiTouyuRow,
  type MasterNyukosakiRow,
  type MasterSeikyuJissekiRow,
  type MasterSyouhinKokyakuRow,
  type MasterSyouhinRow,
  type MasterTenkiRow,
  type MasterYoukiKouseiRow,
  type NichijiSetteiHaisouPreviewResult,
  type NichijiSetteiKenshinPreviewResult,
  type NichijiSetteiNyukinPreviewResult,
  type NichijiSetteiPreviewResult,
  type NichijiSetteiTouyuPreviewResult,
  type NyukoPreviewResult,
  type NyukinMeisaiPreviewResult,
  type NyukinRirekiPreviewResult,
  type NyukosakiPreviewResult,
  type PreviewResult,
  type SeikyuJissekiPreviewResult,
  type SqliteExportResult,
  type StringRange,
  type SyouhinKokyakuPreviewResult,
  type SyouhinPreviewResult,
  type TenkiPreviewResult,
  type TouyuUriagePreviewResult,
  type YoukiKouseiPreviewResult,
  type ChikettoPreviewResult,
} from '../../../shared/types';
import {
  BTN_GHOST,
  BTN_PRIMARY_LG,
  BTN_SECONDARY,
  CARD_CLASS,
  CODE_CHIP_CLASS,
  INPUT_CLASS,
} from '../styles/uiClasses';
import { RangeFilterField, type RangeTextValue } from './RangeFilterField';
import { WifiShareSection } from './WifiShareSection';

interface KaisyaExportPanelProps {
  dbConfig: DbConnectionConfig;
  outputDir: string;
  hhtMdbPath: string;
  kenshinYoteiOptions: KenshinYoteiOptions;
  onOutputDirChange: (dir: string) => void;
  onHhtMdbPathChange: (mdbPath: string) => void;
  onKenshinYoteiOptionsChange: (options: KenshinYoteiOptions) => void;
}

type FilterKey =
  | 'kaisyaCode'
  | 'chikuCode'
  | 'kokyakuCode'
  | 'edaBangou'
  | 'haisouCenter'
  | 'tantousyaCode'
  | 'kensinJyunro'
  | 'kenshinNengetu'
  | 'kensinYoteibi'
  | 'seikyuSimebi';
type PreviewTab =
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

const KENSHIN_ONLY_TABS: ReadonlySet<PreviewTab> = new Set<PreviewTab>([
  'nichiji_settei_kenshin',
  'kenshin_yotei',
  'kenshin_konkai',
  'kenshin_lease',
  'kenshin_ryoukinhyou',
  'kenshin_kako',
  'kensin_kaisya_comment',
  'kensin_ryoukin_comment',
  'kensin_uriage_meisai',
  'kensin_rireki',
]);

const TOUYU_ONLY_TABS: ReadonlySet<PreviewTab> = new Set<PreviewTab>([
  'nichiji_settei_touyu',
  'chiketto',
  'touyu_uriage',
  'nyukosaki',
  'nyuko',
  'syouhin_kokyaku',
  'tenki',
]);

const HAISOU_ONLY_TABS: ReadonlySet<PreviewTab> = new Set<PreviewTab>([
  'nichiji_settei_haisou',
  'haisou_yotei',
  'haisou_youki_master',
  'haisou_youki_setifile',
  'haisou_konkai',
  'haisou_hikitori',
  'haisou_torituke',
  'haisou_rireki',
  'haisou_torituke_rireki',
  'haisou_hikitori_rireki',
]);

const NYUKIN_ONLY_TABS: ReadonlySet<PreviewTab> = new Set<PreviewTab>([
  'nichiji_settei_nyukin',
  'nyukin_meisai',
  'nyukin_rireki',
]);

const EMPTY_BY_SPEC_TABS: ReadonlySet<PreviewTab> = new Set<PreviewTab>([
  'kensin_rireki',
  'chiketto',
  'touyu_uriage',
  'nyuko',
  'haisou_konkai',
  'haisou_torituke',
  'haisou_rireki',
  'haisou_torituke_rireki',
  'haisou_hikitori_rireki',
  'nyukin_meisai',
  'nyukin_rireki',
]);

type FilterTextState = Record<FilterKey, RangeTextValue>;

const INITIAL_FILTER_TEXT: FilterTextState = {
  kaisyaCode: { from: '', to: '' },
  chikuCode: { from: '', to: '' },
  kokyakuCode: { from: '', to: '' },
  edaBangou: { from: '', to: '' },
  haisouCenter: { from: '', to: '' },
  tantousyaCode: { from: '', to: '' },
  kensinJyunro: { from: '', to: '' },
  kenshinNengetu: { from: '', to: '' },
  kensinYoteibi: { from: '', to: '' },
  seikyuSimebi: { from: '', to: '' },
};

const FILTER_FIELDS: Array<{
  key: FilterKey;
  label: string;
  note: string;
  fromPlaceholder: string;
  toPlaceholder: string;
  separator?: string;
  fromSuffix?: string;
  toSuffix?: string;
  inputMode?: 'numeric' | 'text';
  fromAriaLabel?: string;
  toAriaLabel?: string;
}> = [
  {
    key: 'kaisyaCode',
    label: '会社コード',
    note: '会社マスタ / 顧客マスタ固有 共通',
    fromPlaceholder: '例: 1',
    toPlaceholder: '例: 9999',
  },
  {
    key: 'chikuCode',
    label: '地区コード',
    note: '顧客マスタ固有',
    fromPlaceholder: '例: 1',
    toPlaceholder: '例: 999',
  },
  {
    key: 'kokyakuCode',
    label: '顧客コード',
    note: '顧客マスタ固有',
    fromPlaceholder: '例: 1',
    toPlaceholder: '例: 999999',
  },
  {
    key: 'edaBangou',
    label: '枝番号',
    note: '顧客マスタ固有',
    fromPlaceholder: '例: 0',
    toPlaceholder: '例: 99',
  },
  {
    key: 'haisouCenter',
    label: '配送センター',
    note: '基本: 配送センタ区分 (0〜255)',
    fromPlaceholder: '例: 1',
    toPlaceholder: '例: 10',
  },
  {
    key: 'tantousyaCode',
    label: '担当者コード',
    note: '基本: 検針担当者',
    fromPlaceholder: '例: 1',
    toPlaceholder: '例: 999',
  },
  {
    key: 'kensinJyunro',
    label: '検針順路コード',
    note: '基本: 検針順路コード（文字列）',
    fromPlaceholder: '例: 0001',
    toPlaceholder: '例: 9999',
    inputMode: 'text',
  },
  {
    key: 'kenshinNengetu',
    label: '検針年月',
    note: '基本: 検針日付（指定年月未満）',
    fromPlaceholder: '西暦年 (例: 2026)',
    toPlaceholder: '月 1〜12 (例: 12)',
    separator: '／',
    fromSuffix: '年',
    toSuffix: '月未満',
    fromAriaLabel: '検針年月 西暦年',
    toAriaLabel: '検針年月 月（1〜12）',
  },
  {
    key: 'kensinYoteibi',
    label: '検針予定日',
    note: '基本: 検針予定日 (0〜99日)',
    fromPlaceholder: '0〜99 (例: 1)',
    toPlaceholder: '0〜99 (例: 99)',
    fromSuffix: '日',
    toSuffix: '日',
  },
  {
    key: 'seikyuSimebi',
    label: '請求締日',
    note: '固有: 締日1 (0〜99)',
    fromPlaceholder: '例: 1',
    toPlaceholder: '例: 31',
  },
];

interface ColumnDef<T> {
  title: string;
  physical: string;
  align?: 'right';
  muted?: boolean;
  render: (row: T) => string | number;
}

const KAISYA_COLUMNS: ColumnDef<MasterKaisyaRow>[] = [
  { title: '1. ID（連番）', physical: 'id', align: 'right', render: (r) => r.id },
  {
    title: '2. 会社コード',
    physical: 'kaisya_code',
    align: 'right',
    render: (r) => r.kaisya_code ?? '',
  },
  { title: '3. 会社名', physical: 'kaisyamei', render: (r) => r.kaisyamei },
  { title: '4. 住所1', physical: 'jyusyo1', render: (r) => r.jyusyo1 },
  { title: '5. 住所2', physical: 'jyusyo2', render: (r) => r.jyusyo2 },
  { title: '6. 電話番号', physical: 'denwabangou', render: (r) => r.denwabangou },
  {
    title: '7. 企業登録番号',
    physical: 'tourokubangou',
    muted: true,
    render: (r) => r.tourokubangou || '(空)',
  },
  {
    title: '8. 料金表使用会社',
    physical: 'ryoukinhyou_siyoukaisya',
    align: 'right',
    render: (r) => r.ryoukinhyou_siyoukaisya ?? '',
  },
];

const KOKYAKU_KOYU_COLUMNS: ColumnDef<MasterKokyakuKoyuRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 顧客名カナ', physical: 'kokyaku_kana', render: (r) => r.kokyaku_kana },
  { title: '7. 顧客名漢字', physical: 'kokyaku_kanji', render: (r) => r.kokyaku_kanji },
  { title: '8. 郵便番号1', physical: 'yubin_bangou1', render: (r) => r.yubin_bangou1 },
  { title: '9. 郵便番号2', physical: 'yubin_bangou2', render: (r) => r.yubin_bangou2 },
  { title: '10. 住所１_漢字', physical: 'jyusyo1_kanji', render: (r) => r.jyusyo1_kanji },
  { title: '11. 住所２_漢字', physical: 'jyusyo2_kanji', render: (r) => r.jyusyo2_kanji },
  { title: '12. 電話番号1', physical: 'denwa1', render: (r) => r.denwa1 },
  { title: '13. 電話番号2', physical: 'denwa2', render: (r) => r.denwa2 },
  { title: '14. FAX番号', physical: 'fax', render: (r) => r.fax },
  { title: '15. 地図番号', physical: 'chizu_bangou', render: (r) => r.chizu_bangou },
  { title: '16. 入金方法', physical: 'nyukin_houhou', align: 'right', render: (r) => r.nyukin_houhou },
  { title: '17. 請求区分', physical: 'seikyu_kubun', align: 'right', render: (r) => r.seikyu_kubun },
  { title: '18. 請求先コード', physical: 'seikyusaki_code', render: (r) => r.seikyusaki_code },
  { title: '19. 請求先名', physical: 'seikyusaki_mei', muted: true, render: (r) => r.seikyusaki_mei || '(空)' },
  { title: '20. 支払銀行コード', physical: 'siharaiginkou_code', muted: true, render: (r) => r.siharaiginkou_code || '(空)' },
  { title: '21. 支払支店コード', physical: 'siharaisiten_code', muted: true, render: (r) => r.siharaisiten_code || '(空)' },
  { title: '22. 売掛残高', physical: 'urikake_zandaka', align: 'right', render: (r) => r.urikake_zandaka },
  { title: '23. 引落予定日', physical: 'hikiotoshi_yotei_bi', muted: true, render: (r) => r.hikiotoshi_yotei_bi || '(空)' },
  { title: '24. 引落金額(予定)', physical: 'hikiotoshi_yotei_kingaku', align: 'right', render: (r) => r.hikiotoshi_yotei_kingaku },
  { title: '25. 引落結果(予定)', physical: 'hikiotoshi_yotei_kekka', align: 'right', render: (r) => r.hikiotoshi_yotei_kekka },
  { title: '26. 消費税区分', physical: 'syouhizeikubun', align: 'right', render: (r) => r.syouhizeikubun },
  { title: '27. 消費税区分2', physical: 'syouhizeikubun', align: 'right', render: (r) => r.syouhizeikubun2 },
  { title: '28. 灯油区分', physical: 'touyukubun', align: 'right', render: (r) => r.touyukubun },
  { title: '29. メータ番号', physical: 'mater_bangou', muted: true, render: (r) => r.mater_bangou || '(空)' },
  { title: '30. 灯油伝票添付区分', physical: 'denpyotenpukubun', align: 'right', render: (r) => r.denpyotenpukubun },
  { title: '31. 灯油現金掛区分', physical: 'touyugenkinkakekubun', align: 'right', render: (r) => r.touyugenkinkakekubun },
  { title: '32. 免税数量', physical: 'menzeisuryou', align: 'right', render: (r) => r.menzeisuryou },
  { title: '33. 緯度', physical: 'ido', muted: true, render: (r) => r.ido || '(空)' },
  { title: '34. 経度', physical: 'keido', muted: true, render: (r) => r.keido || '(空)' },
];

const KOKYAKU_KIHON_COLUMNS: ColumnDef<MasterKokyakuKihonRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 供給区分', physical: 'kyoukyu_kubun', align: 'right', render: (r) => r.kyoukyu_kubun },
  { title: '7. 用途区分', physical: 'youto_kubun', align: 'right', render: (r) => r.youto_kubun },
  { title: '8. 施設区分', physical: 'sisetsu_kubun', align: 'right', render: (r) => r.sisetsu_kubun },
  { title: '9. 調査点検表番号', physical: 'cyousatenkenhyou_bangou', align: 'right', render: (r) => r.cyousatenkenhyou_bangou },
  { title: '10. 保安センタ', physical: 'hoan_senta', align: 'right', render: (r) => r.hoan_senta },
  { title: '11. 保安担当者', physical: 'hoan_tantousya', align: 'right', render: (r) => r.hoan_tantousya },
  { title: '12. 販売店からの距離', physical: 'hanbaiten_kyori', align: 'right', render: (r) => r.hanbaiten_kyori },
  { title: '13. 大規模飲食店', physical: 'daikibo_insyokuten', align: 'right', render: (r) => r.daikibo_insyokuten },
  { title: '14. 建築物区分', physical: 'kenchiku_kubun', align: 'right', render: (r) => r.kenchiku_kubun },
  { title: '15. 検針担当者', physical: 'kensin_tantousya', align: 'right', render: (r) => r.kensin_tantousya },
  { title: '16. 配送センタ区分', physical: 'haisousenta_kubun', align: 'right', render: (r) => r.haisousenta_kubun },
  { title: '17. 配送担当者', physical: 'haisou_tantousya', align: 'right', render: (r) => r.haisou_tantousya },
  { title: '18. 検針日付', physical: 'kensin_hiduke', render: (r) => r.kensin_hiduke },
  { title: '19. 検針指針', physical: 'kensin_sisin', align: 'right', render: (r) => r.kensin_sisin },
  { title: '20. 検針指針2', physical: 'kensin_sisin2', align: 'right', render: (r) => r.kensin_sisin2 },
  { title: '21. 検針指針3', physical: 'kensin_sisin3', align: 'right', render: (r) => r.kensin_sisin3 },
  { title: '22. 検針指針4', physical: 'kensin_sisin4', align: 'right', render: (r) => r.kensin_sisin4 },
  { title: '23. 検針指針5', physical: 'kensin_sisin5', align: 'right', render: (r) => r.kensin_sisin5 },
  { title: '24. 検針使用量', physical: 'kensin_syouryou', align: 'right', render: (r) => r.kensin_syouryou },
  { title: '25. 検針時日当り', physical: 'kensin_hiatari', align: 'right', render: (r) => r.kensin_hiatari },
  { title: '26. メータ切替日付', physical: 'metakirikae_hiduke', render: (r) => r.metakirikae_hiduke },
  { title: '27. 旧メータ指針', physical: 'kyumeta_sisin', align: 'right', render: (r) => r.kyumeta_sisin },
  { title: '28. 新メータ指針', physical: 'sinmeta_sisin', align: 'right', render: (r) => r.sinmeta_sisin },
  { title: '29. 旧メータ使用量', physical: 'kyumeta_siyouryou', align: 'right', render: (r) => r.kyumeta_siyouryou },
  { title: '30. メータ換算値', physical: 'mater_kansan', align: 'right', render: (r) => r.mater_kansan },
  { title: '31. ハイブリッドメータ区分', physical: 'haiburiddo_kubun', align: 'right', render: (r) => r.haiburiddo_kubun },
  { title: '32. 開閉栓区分', physical: 'kaiheisen_kubun', align: 'right', render: (r) => r.kaiheisen_kubun },
  { title: '33. 開閉栓日付', physical: 'kaiheisen_hiduke', render: (r) => r.kaiheisen_hiduke },
  { title: '34. 開閉栓指針', physical: 'kaiheisen_sisin', align: 'right', render: (r) => r.kaiheisen_sisin },
  { title: '35. ガス料金表番号', physical: 'ryoukin_no', align: 'right', render: (r) => r.ryoukin_no },
  { title: '36. 契約単価１', physical: 'keiyaku_tanka1', align: 'right', render: (r) => r.keiyaku_tanka1 },
  { title: '37. 基本料金１', physical: 'kihon_ryoukin', align: 'right', render: (r) => r.kihon_ryoukin },
  { title: '38. 検針順路コード', physical: 'kensin_jyunro', render: (r) => r.kensin_jyunro },
  { title: '39. 配送順路コード', physical: 'haisou_jyunro', render: (r) => r.haisou_jyunro },
  { title: '40. 簡易ガス区分', physical: 'kanigas_kubun', align: 'right', render: (r) => r.kanigas_kubun },
  { title: '41. 集中監視区分', physical: 'syutyukanshi_kubun', align: 'right', render: (r) => r.syutyukanshi_kubun },
  { title: '42. 配送方式', physical: 'haisou_houshiki', align: 'right', render: (r) => r.haisou_houshiki },
  { title: '43. 交換区分', physical: 'koukan_kubun', align: 'right', render: (r) => r.koukan_kubun },
  { title: '44. 配送担当者コード', physical: 'haisou_tantousya_code', align: 'right', render: (r) => r.haisou_tantousya_code },
  { title: '45. 配送親コード', physical: 'haisou_oya_code', render: (r) => r.haisou_oya_code },
  { title: '46. 配送区分', physical: 'haisou_kubun', align: 'right', render: (r) => r.haisou_kubun },
  { title: '47. 配送票印刷区分', physical: 'haisouhyou_insatsu_kubun', align: 'right', render: (r) => r.haisouhyou_insatsu_kubun },
  { title: '48. 配送指示区分', physical: 'haisou_shiji_kubun', align: 'right', render: (r) => r.haisou_shiji_kubun },
  { title: '49. 配送日付', physical: 'haisou_hiduke', render: (r) => r.haisou_hiduke },
  { title: '50. 配送指針', physical: 'haisou_shishin', align: 'right', render: (r) => r.haisou_shishin },
  { title: '51. 配送使用量', physical: 'haisou_shiyouryou', align: 'right', render: (r) => r.haisou_shiyouryou },
  { title: '52. 配送時日当り', physical: 'haisou_1nichi_siyou', align: 'right', render: (r) => r.haisou_1nichi_siyou },
  { title: '53. 配送予定日1', physical: 'haisou_yoteibi', render: (r) => r.haisou_yoteibi },
  { title: '54. 配送予想指針1', physical: 'haisou_yosoushishin', align: 'right', render: (r) => r.haisou_yosoushishin },
  { title: '55. 予想1日使用量', physical: 'haisou_yosou_1nichi_siyou', align: 'right', render: (r) => r.haisou_yosou_1nichi_siyou },
  { title: '56. ガス切れ日付', physical: 'gasukirebi', render: (r) => r.gasukirebi },
  { title: '57. ガス切れ指針', physical: 'gasukire_shishin', align: 'right', render: (r) => r.gasukire_shishin },
];

const KINYUKIKAN_COLUMNS: ColumnDef<MasterKinyukikanRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 銀行コード', physical: 'ginkou_code', align: 'right', render: (r) => r.ginkou_code },
  { title: '3. 支店コード', physical: 'siten_code', align: 'right', render: (r) => r.siten_code },
  { title: '4. 金融機関名', physical: 'kinyukikanmei', render: (r) => r.kinyukikanmei },
];

const NICHIJI_SETTEI_COLUMNS: ColumnDef<MasterNichijiSetteiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '3. 担当者コード', physical: 'tantousya_code', align: 'right', render: (r) => r.tantousya_code },
];

const KENSHIN_YOTEI_OPTION_FIELDS: ReadonlyArray<{
  key: keyof KenshinYoteiOptions;
  label: string;
}> = [
  { key: 'includeHeisen', label: '閉栓を出力' },
  { key: 'includeDenpyo', label: '検針区分：伝票を出力' },
  { key: 'includeHht', label: '検針区分：HHTを出力' },
  { key: 'includeSyutyu', label: '検針区分：集中監視を出力' },
  { key: 'includeGaibu', label: '検針区分：外部連携を出力' },
  { key: 'includeIppanGas', label: '一般ガスを出力' },
  { key: 'includeKaniGas', label: '簡易ガスを出力' },
  { key: 'includeJyunroUnset', label: '検針順路未設定を出力' },
];

const NICHIJI_SETTEI_KENSHIN_COLUMNS: ColumnDef<MasterNichijiSetteiKenshinRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '3. 担当者コード', physical: 'tantousya_code', align: 'right', render: (r) => r.tantousya_code },
  { title: '4. 消費税率1', physical: 'syouhizeiritu1', align: 'right', render: (r) => r.syouhizeiritu1 },
  { title: '5. 消費税率2', physical: 'syouhizeiritu2', align: 'right', render: (r) => r.syouhizeiritu2 },
  { title: '6. 使用量警告_上限', physical: 'keikoku_jyougen', align: 'right', render: (r) => r.keikoku_jyougen },
  { title: '7. 仕様量警告_下限', physical: 'keikoku_kagen', align: 'right', render: (r) => r.keikoku_kagen },
  { title: '8. 釣り銭準備金', physical: 'turisen_jyunbikin', align: 'right', render: (r) => r.turisen_jyunbikin },
];

const KENSHIN_YOTEI_COLUMNS: ColumnDef<MasterKenshinYoteiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 検針順路コード', physical: 'kensin_jyunro', render: (r) => r.kensin_jyunro },
];

const KOUZA_FURIKAE_COLUMNS: ColumnDef<MasterKouzaFurikaeRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 履歴番号', physical: 'rireki_bangou', align: 'right', render: (r) => r.rireki_bangou },
  { title: '7. 入金方法', physical: 'nyukin_houhou', align: 'right', render: (r) => r.nyukin_houhou },
  { title: '8. 年月', physical: 'nengetu', render: (r) => r.nengetu },
  { title: '9. 締日', physical: 'simebi', align: 'right', render: (r) => r.simebi },
  { title: '10. 銀行番号', physical: 'ginkou_bangou', align: 'right', render: (r) => r.ginkou_bangou },
  { title: '11. 支店番号', physical: 'siten_bangou', align: 'right', render: (r) => r.siten_bangou },
  { title: '12. 預金種別', physical: 'yokin_syubetu', align: 'right', render: (r) => r.yokin_syubetu },
  { title: '13. 引落日', physical: 'hikiotoshibi', render: (r) => r.hikiotoshibi },
  { title: '14. 振替結果コード', physical: 'furikaekekkacode', align: 'right', render: (r) => r.furikaekekkacode },
  { title: '15. 請求金額(修正後)', physical: 'seikyu_kingaku', align: 'right', render: (r) => r.seikyu_kingaku },
  { title: '16. 入金作成済フラグ', physical: 'nyukinsakusei_flg', align: 'right', render: (r) => r.nyukinsakusei_flg },
];

const YOUKI_KOUSEI_COLUMNS: ColumnDef<MasterYoukiKouseiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細番号', physical: 'meisai_bangou', align: 'right', render: (r) => r.meisai_bangou },
  { title: '7. 設置容器容量', physical: 'settiyouki_youryou', align: 'right', render: (r) => r.settiyouki_youryou },
  { title: '8. 設置容器本数', physical: 'settiyouki_honsu1', align: 'right', render: (r) => r.settiyouki_honsu1 },
  { title: '9. 設置容量', physical: 'setti_youryou1', align: 'right', render: (r) => r.setti_youryou1 },
  { title: '10. 交換容器本数1', physical: 'koukanyouki_honsu1', align: 'right', render: (r) => r.koukanyouki_honsu1 },
  { title: '11. 交換容量1', physical: 'koukan_youryou1', align: 'right', render: (r) => r.koukan_youryou1 },
  { title: '12. 交換容器本数2', physical: 'koukanyouki_honsu2', align: 'right', render: (r) => r.koukanyouki_honsu2 },
  { title: '13. 交換容量2', physical: 'koukan_youryou2', align: 'right', render: (r) => r.koukan_youryou2 },
];

const SEIKYU_JISSEKI_COLUMNS: ColumnDef<MasterSeikyuJissekiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 請求日付', physical: 'seikyu_hiduke', render: (r) => r.seikyu_hiduke },
  { title: '7. 前回請求金額', physical: 'zenkai_seikyu_kingaku', align: 'right', render: (r) => r.zenkai_seikyu_kingaku },
  { title: '8. 今回入金金額', physical: 'konkai_nyukin_kingaku', align: 'right', render: (r) => r.konkai_nyukin_kingaku },
  { title: '9. 今回調整金額', physical: 'konkai_cyousei_kingaku', align: 'right', render: (r) => r.konkai_cyousei_kingaku },
  { title: '10. 今回売上金額', physical: 'konkai_uriage_kingaku', align: 'right', render: (r) => r.konkai_uriage_kingaku },
  { title: '11. 今回消費税', physical: 'konkai_syouhizei', align: 'right', render: (r) => r.konkai_syouhizei },
  { title: '12. 今回軽油税', physical: 'konkai_keiyuzei', align: 'right', render: (r) => r.konkai_keiyuzei },
];

const KUBUN_COLUMNS: ColumnDef<MasterKubunRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 区分1', physical: 'kubun1', align: 'right', render: (r) => r.kubun1 },
  { title: '3. 区分2', physical: 'kubun2', align: 'right', render: (r) => r.kubun2 },
  { title: '4. 区分コード', physical: 'kubun_code', align: 'right', render: (r) => r.kubun_code },
  { title: '5. 区分名1', physical: 'kubunmei1', render: (r) => r.kubunmei1 },
  { title: '6. 区分名2', physical: 'kubunmei2', render: (r) => r.kubunmei2 },
  { title: '7. 区分名3', physical: 'kubunmei3', render: (r) => r.kubunmei3 },
  { title: '8. 区分名4', physical: 'kubunmei4', render: (r) => r.kubunmei4 },
];

const HYOUJI_COLUMNS: ColumnDef<MasterHyoujiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 表示区分', physical: 'hyouji_kubun', align: 'right', render: (r) => r.hyouji_kubun },
  { title: '3. 表示コード', physical: 'hyouji_code', align: 'right', render: (r) => r.hyouji_code },
  { title: '4. 表示名1', physical: 'hyoujimei1', render: (r) => r.hyoujimei1 },
  { title: '5. 表示名2', physical: 'hyoujimei2', render: (r) => r.hyoujimei2 },
];

const SYOUHIN_COLUMNS: ColumnDef<MasterSyouhinRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 商品コード', physical: 'syouhin_code', render: (r) => r.syouhin_code },
  { title: '3. 商品名(漢字)', physical: 'syouhin_kanji', render: (r) => r.syouhin_kanji },
  { title: '4. 商品名(カナ)', physical: 'syouhin_kana', render: (r) => r.syouhin_kana },
  { title: '5. 消費税区分', physical: 'syouhizeikubun', align: 'right', render: (r) => r.syouhizeikubun },
  { title: '6. 消費税率', physical: 'syouhizeiritu', align: 'right', render: (r) => r.syouhizeiritu },
  { title: '7. 軽減税率区分', physical: 'keigenzeiritukubun', align: 'right', render: (r) => r.keigenzeiritukubun },
  { title: '8. 非課税単価', physical: 'hikazei_tanka', align: 'right', render: (r) => r.hikazei_tanka },
  { title: '9. 単位', physical: 'tani', align: 'right', render: (r) => r.tani },
];

const KENSHIN_KONKAI_COLUMNS: ColumnDef<DataKenshinKonkaiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 担当者コード', physical: 'tantousya', align: 'right', render: (r) => r.tantousya },
  { title: '7. 検針日付', physical: 'kensin_hiduke', render: (r) => r.kensin_hiduke },
  { title: '8. 検針指針', physical: 'kensin_sisin', align: 'right', render: (r) => r.kensin_sisin },
  { title: '9. 検針使用量', physical: 'kensin_siyouryou', align: 'right', render: (r) => r.kensin_siyouryou },
  { title: '10. ガス料金', physical: 'gasryoukin', align: 'right', render: (r) => r.gasryoukin },
  { title: '11. 消費税', physical: 'syouhizei', align: 'right', render: (r) => r.syouhizei },
  { title: '12. リース料金', physical: 'rease_ryoukin', align: 'right', render: (r) => r.rease_ryoukin },
  { title: '13. リース消費税', physical: 'rease_syouhizei', align: 'right', render: (r) => r.rease_syouhizei },
  { title: '14. 入金日付', physical: 'nyukin_hiduke', render: (r) => r.nyukin_hiduke },
  { title: '15. 入金金額', physical: 'nyukin_kingaku', align: 'right', render: (r) => r.nyukin_kingaku },
  { title: '16. 値引金額', physical: 'nebikii_kingaku', align: 'right', render: (r) => r.nebikii_kingaku },
  { title: '17. 売上値引', physical: 'uriage_nebiki', align: 'right', render: (r) => r.uriage_nebiki },
  ...Array.from({ length: 20 }, (_, i): ColumnDef<DataKenshinKonkaiRow> => {
    const num = i + 1;
    const key = `hoan_tenken${num}` as keyof DataKenshinKonkaiRow;
    return {
      title: `${17 + num}. 保安点検${num}`,
      physical: key,
      align: 'right',
      render: (r) => r[key],
    };
  }),
  { title: '38. メータランプ', physical: 'mater_lamp', align: 'right', render: (r) => r.mater_lamp },
  { title: '39. 緯度', physical: 'ido', muted: true, render: (r) => r.ido || '(空)' },
  { title: '40. 経度', physical: 'keido', muted: true, render: (r) => r.keido || '(空)' },
];

const KENSHIN_LEASE_COLUMNS: ColumnDef<MasterKenshinLeaseRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細番号', physical: 'meisai_bangou', align: 'right', render: (r) => r.meisai_bangou },
  { title: '7. 商品名', physical: 'syouhinmei', render: (r) => r.syouhinmei },
  { title: '8. 金額', physical: 'kingaku', align: 'right', render: (r) => r.kingaku },
  { title: '9. 消費税', physical: 'syouhizei', align: 'right', render: (r) => r.syouhizei },
];

const KENSHIN_RYOUKINHYOU_COLUMNS: ColumnDef<MasterKenshinRyoukinhyouRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 支店コード', physical: 'shiten_code', align: 'right', render: (r) => r.shiten_code },
  { title: '4. 商品コード', physical: 'syouhin_code', render: (r) => r.syouhin_code },
  { title: '5. 料金表番号', physical: 'ryoukin_number', align: 'right', render: (r) => r.ryoukin_number },
  { title: '6. 明細番号', physical: 'meisai_number', align: 'right', render: (r) => r.meisai_number },
  { title: '7. 施行日付開始', physical: 'sikou_kaisibi', render: (r) => r.sikou_kaisibi },
  { title: '8. 施行日付終了', physical: 'sikou_syuryou', render: (r) => r.sikou_syuryou },
  { title: '9. 金額端数区分', physical: 'kingaku_hasukubun', align: 'right', render: (r) => r.kingaku_hasukubun },
  { title: '10. 金額端数位置', physical: 'kingaku_hasuichi', align: 'right', render: (r) => r.kingaku_hasuichi },
  { title: '11. 消費税端数区分', physical: 'syouhizei_hasukubun', align: 'right', render: (r) => r.syouhizei_hasukubun },
  { title: '12. 消費税端数位置', physical: 'syouhizei_hasuiti', align: 'right', render: (r) => r.syouhizei_hasuiti },
  { title: '13. 端数方式', physical: 'hasu_housiki', align: 'right', render: (r) => r.hasu_housiki },
  { title: '14. 範囲計算フラグ', physical: 'hanikeisan_flg', align: 'right', render: (r) => r.hanikeisan_flg },
  { title: '15. 基本料金', physical: 'kihon_ryoukin', align: 'right', render: (r) => r.kihon_ryoukin },
  { title: '16. 設備使用料金', physical: 'setubi_siyouryoukin', align: 'right', render: (r) => r.setubi_siyouryoukin },
  { title: '17. 値引料金', physical: 'nebiki_ryoukin', align: 'right', render: (r) => r.nebiki_ryoukin },
  { title: '18. 値引率', physical: 'nebiki_ritu', align: 'right', render: (r) => r.nebiki_ritu },
  { title: '19. 使用量範囲開始', physical: 'siyouryou_hani_kaisi', align: 'right', render: (r) => r.siyouryou_hani_kaisi },
  { title: '20. 使用量範囲終了', physical: 'siyouryou_hani_syuryou', align: 'right', render: (r) => r.siyouryou_hani_syuryou },
  { title: '21. 単価', physical: 'tanka', align: 'right', render: (r) => r.tanka },
  { title: '22. 値引単価', physical: 'nebiki_tanak', align: 'right', render: (r) => r.nebiki_tanak },
  { title: '23. 値引率単価', physical: 'nebiki_ritu_tanka', align: 'right', render: (r) => r.nebiki_ritu_tanka },
];

const KENSHIN_KAKO_COLUMNS: ColumnDef<MasterKenshinKakoRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '7. 指針', physical: 'sisin', align: 'right', render: (r) => r.sisin },
  { title: '8. 使用量', physical: 'siyouryou', align: 'right', render: (r) => r.siyouryou },
  { title: '9. 1日使用量', physical: 'ichinichi_siyouryou', align: 'right', render: (r) => r.ichinichi_siyouryou },
];

const KENSIN_KAISYA_COMMENT_COLUMNS: ColumnDef<MasterKensinKaisyaCommentRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. コメント1', physical: 'comment1', render: (r) => r.comment1 },
  { title: '4. コメント2', physical: 'comment2', render: (r) => r.comment2 },
  { title: '5. コメント3', physical: 'comment3', render: (r) => r.comment3 },
];

const KENSIN_RYOUKIN_COMMENT_COLUMNS: ColumnDef<MasterKensinRyoukinCommentRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 料金コード', physical: 'ryoukin_code', align: 'right', render: (r) => r.ryoukin_code },
  { title: '3. コメント1', physical: 'comment1', render: (r) => r.comment1 },
  { title: '4. コメント2', physical: 'comment2', render: (r) => r.comment2 },
  { title: '5. コメント3', physical: 'comment3', render: (r) => r.comment3 },
];

const KENSIN_URIAGE_MEISAI_COLUMNS: ColumnDef<MasterKensinUriageMeisaiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細番号', physical: 'meisai_bangou', align: 'right', render: (r) => r.meisai_bangou },
  { title: '7. 伝票日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '8. 商品コード', physical: 'syouhin_code', render: (r) => r.syouhin_code },
  { title: '9. 商品名', physical: 'syouhin_mei', render: (r) => r.syouhin_mei },
  { title: '10. 金額', physical: 'kingaku', align: 'right', render: (r) => r.kingaku },
  { title: '11. 消費税', physical: 'syouhizei', align: 'right', render: (r) => r.syouhizei },
  { title: '12. 数量', physical: 'suryou', align: 'right', render: (r) => r.suryou },
  { title: '13. 消費税率', physical: 'syouhizeiritu', align: 'right', render: (r) => r.syouhizeiritu },
  { title: '14. 軽減税率区分', physical: 'keigenzeiritu', align: 'right', render: (r) => r.keigenzeiritu },
  { title: '15. 入金金額', physical: 'nyukin_kingaku', align: 'right', render: (r) => r.nyukin_kingaku },
  { title: '16. 請求更新日付', physical: 'seikyukoushin_hiduke', muted: true, render: (r) => r.seikyukoushin_hiduke || '(空)' },
];

const KENSIN_RIREKI_COLUMNS: ColumnDef<DataKensinRirekiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細番号', physical: 'meisai_bangou', align: 'right', render: (r) => r.meisai_bangou },
  { title: '7. 検針日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '8. 時刻', physical: 'jikoku', render: (r) => r.jikoku },
  { title: '9. 指針', physical: 'sisin', align: 'right', render: (r) => r.sisin },
  { title: '10. 使用量', physical: 'siyouryou', align: 'right', render: (r) => r.siyouryou },
  { title: '11. 金額', physical: 'kingaku', align: 'right', render: (r) => r.kingaku },
  { title: '12. 消費税', physical: 'syouhizei', align: 'right', render: (r) => r.syouhizei },
  { title: '13. 預り金', physical: 'azukarikin', align: 'right', render: (r) => r.azukarikin },
  { title: '14. 入金値引', physical: 'nyukin_nebiki', align: 'right', render: (r) => r.nyukin_nebiki },
  { title: '15. 売上値引', physical: 'uriage_nebiki', align: 'right', render: (r) => r.uriage_nebiki },
  { title: '16. お釣り', physical: 'oturi', align: 'right', render: (r) => r.oturi },
  { title: '17. 入金金額', physical: 'nyukin_kingaku', align: 'right', render: (r) => r.nyukin_kingaku },
  { title: '18. 印刷フラグ', physical: 'insatsu_flg', align: 'right', render: (r) => r.insatsu_flg },
];

const NICHIJI_SETTEI_TOUYU_COLUMNS: ColumnDef<MasterNichijiSetteiTouyuRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '3. 時刻', physical: 'jikoku', render: (r) => r.jikoku },
  { title: '4. 倉庫コード', physical: 'souko_code', align: 'right', render: (r) => r.souko_code },
  { title: '5. 担当者コード', physical: 'tantousya_code', align: 'right', render: (r) => r.tantousya_code },
  { title: '6. 天候区分', physical: 'tenkou', align: 'right', render: (r) => r.tenkou },
  { title: '7. 油槽1商品', physical: 'yusou1syouhincode', render: (r) => r.yusou1syouhincode },
  { title: '8. 油槽2商品', physical: 'yusou2syouhincode', render: (r) => r.yusou2syouhincode },
  { title: '9. 前日在庫1', physical: 'zenjituzaiko1', align: 'right', render: (r) => r.zenjituzaiko1 },
  { title: '10. 前日在庫2', physical: 'zenjituzaiko2', align: 'right', render: (r) => r.zenjituzaiko2 },
  { title: '11. 受入件数', physical: 'ukeiregoukeikensu', align: 'right', render: (r) => r.ukeiregoukeikensu },
  { title: '12. 受入数量', physical: 'ukeiregoukeisuryou', align: 'right', render: (r) => r.ukeiregoukeisuryou },
  { title: '13. 販売件数', physical: 'hanbaigoukeikensu', align: 'right', render: (r) => r.hanbaigoukeikensu },
  { title: '14. 販売数量', physical: 'hanbaigoukeisuryou', align: 'right', render: (r) => r.hanbaigoukeisuryou },
  { title: '15. ゲージ在庫1', physical: 'rorigejizaiko1', align: 'right', render: (r) => r.rorigejizaiko1 },
  { title: '16. ゲージ在庫2', physical: 'rorigejizaiko2', align: 'right', render: (r) => r.rorigejizaiko2 },
  { title: '17. 前日ローリ', physical: 'zenjiturorimeta', align: 'right', render: (r) => r.zenjiturorimeta },
  { title: '18. 当日ローリ', physical: 'toujiturorimeta', align: 'right', render: (r) => r.toujiturorimeta },
  { title: '19. 前日走行', physical: 'zenjitusoukoumeta', align: 'right', render: (r) => r.zenjitusoukoumeta },
  { title: '20. 本日走行', physical: 'honjitusoukometa', align: 'right', render: (r) => r.honjitusoukometa },
  { title: '21. 釣銭準備金', physical: 'turisenjyunbikin', align: 'right', render: (r) => r.turisenjyunbikin },
  { title: '22. 現金売上額', physical: 'genkinuriagekingaku', align: 'right', render: (r) => r.genkinuriagekingaku },
  { title: '23. 返金', physical: 'henkin', align: 'right', render: (r) => r.henkin },
  { title: '24. 入金', physical: 'nyukin', align: 'right', render: (r) => r.nyukin },
  { title: '25. 商品券', physical: 'syouhinken', align: 'right', render: (r) => r.syouhinken },
  { title: '26. 端末No', physical: 'tanmatuno', align: 'right', render: (r) => r.tanmatuno },
  { title: '27. ローリNo', physical: 'rorino', align: 'right', render: (r) => r.rorino },
  { title: '28. チケットA', physical: 'tikettoa', align: 'right', render: (r) => r.tikettoa },
  { title: '29. チケットA開始', physical: 'tikettoahenkyakukaisi', render: (r) => r.tikettoahenkyakukaisi },
  { title: '30. チケットAレート', physical: 'tikettoahenkinrato', align: 'right', render: (r) => r.tikettoahenkinrato },
  { title: '31. チケットB', physical: 'tikettob', align: 'right', render: (r) => r.tikettob },
  { title: '32. チケットB開始', physical: 'tikettobhenkyakukaisi', render: (r) => r.tikettobhenkyakukaisi },
  { title: '33. チケットBレート', physical: 'tikettobhenkinrato', align: 'right', render: (r) => r.tikettobhenkinrato },
  { title: '34. 単価切替数量', physical: 'tankakirikaesuryo', align: 'right', render: (r) => r.tankakirikaesuryo },
  { title: '35. 現金数量単価1', physical: 'genkinsuryotanka1', align: 'right', render: (r) => r.genkinsuryotanka1 },
  { title: '36. 現金数量単価2', physical: 'genkinsuryotanka2', align: 'right', render: (r) => r.genkinsuryotanka2 },
  { title: '37. 現金有り高', physical: 'genkinaridaka', align: 'right', render: (r) => r.genkinaridaka },
];

const CHIKETTO_COLUMNS: ColumnDef<DataChikettoRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細番号', physical: 'meisaibangou', align: 'right', render: (r) => r.meisaibangou },
  { title: '7. チケットNo', physical: 'chikettono', render: (r) => r.chikettono },
  { title: '8. 担当者コード', physical: 'tantoucode', align: 'right', render: (r) => r.tantoucode },
  { title: '9. チケット区分', physical: 'chikettokubun', align: 'right', render: (r) => r.chikettokubun },
  { title: '10. 売上済区分', physical: 'uriagesumikubun', align: 'right', render: (r) => r.uriagesumikubun },
  { title: '11. 売上日付', physical: 'uriagehiduke', render: (r) => r.uriagehiduke },
];

const TOUYU_URIAGE_COLUMNS: ColumnDef<DataTouyuUriageRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細番号', physical: 'meisaibangou', align: 'right', render: (r) => r.meisaibangou },
  { title: '7. 伝票番号', physical: 'denpyoubangou', align: 'right', render: (r) => r.denpyoubangou },
  { title: '8. 売上日付', physical: 'uriagehiduke', render: (r) => r.uriagehiduke },
  { title: '9. 売上時刻', physical: 'uriagejikoku', render: (r) => r.uriagejikoku },
  { title: '10. 売上担当', physical: 'uriagetantou', align: 'right', render: (r) => r.uriagetantou },
  { title: '11. 商品コード', physical: 'syouhincode', render: (r) => r.syouhincode },
  { title: '12. 単価', physical: 'tanka', align: 'right', render: (r) => r.tanka },
  { title: '13. 数量', physical: 'suryou', align: 'right', render: (r) => r.suryou },
  { title: '14. 金額', physical: 'kingaku', align: 'right', render: (r) => r.kingaku },
  { title: '15. 消費税', physical: 'syouhizei', align: 'right', render: (r) => r.syouhizei },
  { title: '16. 消費税率', physical: 'syouhizeiritu', align: 'right', render: (r) => r.syouhizeiritu },
  { title: '17. 軽減税率', physical: 'keigenzeiritu', align: 'right', render: (r) => r.keigenzeiritu },
  { title: '18. 現金掛区分', physical: 'genkinkakekubun', align: 'right', render: (r) => r.genkinkakekubun },
  { title: '19. 入金金額', physical: 'nyukinkingaku', align: 'right', render: (r) => r.nyukinkingaku },
  { title: '20. 振替区分', physical: 'furikaekubun', align: 'right', render: (r) => r.furikaekubun },
  { title: '21. 非課税単価', physical: 'hikazeitanka', align: 'right', render: (r) => r.hikazeitanka },
  { title: '22. 非課税金額', physical: 'hikazeikingaku', align: 'right', render: (r) => r.hikazeikingaku },
  { title: '23. チケットA', physical: 'chikettoa', align: 'right', render: (r) => r.chikettoa },
  { title: '24. チケットB', physical: 'chikettob', align: 'right', render: (r) => r.chikettob },
  { title: '25. 返金', physical: 'henkin', align: 'right', render: (r) => r.henkin },
  { title: '26. 預り金額', physical: 'azukarikingaku', align: 'right', render: (r) => r.azukarikingaku },
  { title: '27. 釣り銭', physical: 'turisen', align: 'right', render: (r) => r.turisen },
  { title: '28. 配送サイクル', physical: 'saikuru', align: 'right', render: (r) => r.saikuru },
  { title: '29. 次回予定', physical: 'jikaiyotei', render: (r) => r.jikaiyotei },
  { title: '30. 緯度', physical: 'ido', render: (r) => r.ido },
  { title: '31. 経度', physical: 'keido', render: (r) => r.keido },
  { title: '32. 出荷場所', physical: 'syukkabasyo', align: 'right', render: (r) => r.syukkabasyo },
  { title: '33. 送信フラグ', physical: 'soushinflag', align: 'right', render: (r) => r.soushinflag },
  { title: '34. 送信日時', physical: 'soushinnichiji', render: (r) => r.soushinnichiji },
  { title: '35. 削除フラグ', physical: 'sakujyoflg', align: 'right', render: (r) => r.sakujyoflg },
];

const NYUKOSAKI_COLUMNS: ColumnDef<MasterNyukosakiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 受入先コード', physical: 'ukeiresakicd', align: 'right', render: (r) => r.ukeiresakicd },
  { title: '3. 受入先名', physical: 'ukeiresakimei', render: (r) => r.ukeiresakimei },
];

const NYUKO_COLUMNS: ColumnDef<DataNyukoRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. ローリNo', physical: 'rolinanba', align: 'right', render: (r) => r.rolinanba },
  { title: '3. 商品コード', physical: 'syouhincode', render: (r) => r.syouhincode },
  { title: '4. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '5. 明細番号', physical: 'meisai', align: 'right', render: (r) => r.meisai },
  { title: '6. 受入No', physical: 'ukeireno', align: 'right', render: (r) => r.ukeireno },
  { title: '7. 受入先', physical: 'ukeiresaki', render: (r) => r.ukeiresaki },
  { title: '8. 受入数量', physical: 'ukeiresu', align: 'right', render: (r) => r.ukeiresu },
];

const SYOUHIN_KOKYAKU_COLUMNS: ColumnDef<MasterSyouhinKokyakuRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 商品コード', physical: 'syouhincode', render: (r) => r.syouhincode },
  { title: '7. 単価1', physical: 'tanka1', align: 'right', render: (r) => r.tanka1 },
  { title: '8. 単価2', physical: 'tanka2', align: 'right', render: (r) => r.tanka2 },
];

const TENKI_COLUMNS: ColumnDef<MasterTenkiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 天気コード', physical: 'tenkicode', align: 'right', render: (r) => r.tenkicode },
  { title: '3. 表示名', physical: 'hyoujimei', render: (r) => r.hyoujimei },
];

const NICHIJI_SETTEI_HAISOU_COLUMNS: ColumnDef<MasterNichijiSetteiHaisouRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '3. 担当者コード', physical: 'tantousya_code', align: 'right', render: (r) => r.tantousya_code },
];

const HAISOU_YOTEI_COLUMNS: ColumnDef<MasterHaisouYoteiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 配送順路コード', physical: 'haisou_jyunro', render: (r) => r.haisou_jyunro },
];

const HAISOU_YOUKI_MASTER_COLUMNS: ColumnDef<HaisouYoukiMasterRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 容器所有会社', physical: 'youkisyoyukaisya', align: 'right', render: (r) => r.youkisyoyukaisya },
  { title: '3. 容器番号', physical: 'youkibangou', render: (r) => r.youkibangou },
  { title: '4. バーコード', physical: 'barcode', render: (r) => r.barcode },
  { title: '5. 記号', physical: 'kigou', render: (r) => r.kigou },
  { title: '6. 番号', physical: 'bangou', render: (r) => r.bangou },
  { title: '7. 容量', physical: 'youryou', align: 'right', render: (r) => r.youryou },
  { title: '8. 製造年月', physical: 'seizounengetu', render: (r) => r.seizounengetu },
  { title: '9. 最新検査年月', physical: 'saishinKensaNengetu', render: (r) => r.saishinKensaNengetu },
  { title: '10. 次回検査年月', physical: 'jikaiKensaNengetu', render: (r) => r.jikaiKensaNengetu },
];

const HAISOU_YOUKI_SETIFILE_COLUMNS: ColumnDef<HaisouYoukiSetifileRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細番号', physical: 'meisaibangou', align: 'right', render: (r) => r.meisaibangou },
  { title: '7. 配送日付', physical: 'haisouhiduke', render: (r) => r.haisouhiduke },
  { title: '8. 容器番号', physical: 'youkibangou', render: (r) => r.youkibangou },
  { title: '9. 記号', physical: 'kigou', render: (r) => r.kigou },
  { title: '10. 番号', physical: 'bangou', render: (r) => r.bangou },
];

const HAISOU_KONKAI_COLUMNS: ColumnDef<HaisouKonkaiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 担当No', physical: 'tantou_bangou', align: 'right', render: (r) => r.tantou_bangou },
  { title: '7. 今回配送日付', physical: 'konkai_haisou_hidule', render: (r) => r.konkai_haisou_hidule },
  { title: '8. 今回配送指針', physical: 'konkai_haisou_sishin', align: 'right', render: (r) => r.konkai_haisou_sishin },
  { title: '9. 今回配送使用量', physical: 'konkai_haisou_siyouryou', align: 'right', render: (r) => r.konkai_haisou_siyouryou },
  { title: '10. 保安点検1', physical: 'hoan_tenken1', align: 'right', render: (r) => r.hoan_tenken1 },
  { title: '11. 保安点検2', physical: 'hoan_tenken2', align: 'right', render: (r) => r.hoan_tenken2 },
  { title: '12. 保安点検3', physical: 'hoan_tenken3', align: 'right', render: (r) => r.hoan_tenken3 },
  { title: '13. 保安点検4', physical: 'hoan_tenken4', align: 'right', render: (r) => r.hoan_tenken4 },
  { title: '14. 保安点検5', physical: 'hoan_tenken5', align: 'right', render: (r) => r.hoan_tenken5 },
  { title: '15. 保安点検6', physical: 'hoan_tenken6', align: 'right', render: (r) => r.hoan_tenken6 },
  { title: '16. 保安点検7', physical: 'hoan_tenken7', align: 'right', render: (r) => r.hoan_tenken7 },
  { title: '17. 保安点検8', physical: 'hoan_tenken8', align: 'right', render: (r) => r.hoan_tenken8 },
  { title: '18. 保安点検9', physical: 'hoan_tenken9', align: 'right', render: (r) => r.hoan_tenken9 },
  { title: '19. 保安点検10', physical: 'hoan_tenken10', align: 'right', render: (r) => r.hoan_tenken10 },
  { title: '20. 保安点検11', physical: 'hoan_tenken11', align: 'right', render: (r) => r.hoan_tenken11 },
  { title: '21. 保安点検12', physical: 'hoan_tenken12', align: 'right', render: (r) => r.hoan_tenken12 },
  { title: '22. 保安点検13', physical: 'hoan_tenken13', align: 'right', render: (r) => r.hoan_tenken13 },
  { title: '23. 保安点検14', physical: 'hoan_tenken14', align: 'right', render: (r) => r.hoan_tenken14 },
  { title: '24. 保安点検15', physical: 'hoan_tenken15', align: 'right', render: (r) => r.hoan_tenken15 },
  { title: '25. 保安点検16', physical: 'hoan_tenken16', align: 'right', render: (r) => r.hoan_tenken16 },
  { title: '26. 保安点検17', physical: 'hoan_tenken17', align: 'right', render: (r) => r.hoan_tenken17 },
  { title: '27. 保安点検18', physical: 'hoan_tenken18', align: 'right', render: (r) => r.hoan_tenken18 },
  { title: '28. 保安点検19', physical: 'hoan_tenken19', align: 'right', render: (r) => r.hoan_tenken19 },
  { title: '29. 保安点検20', physical: 'hoan_tenken20', align: 'right', render: (r) => r.hoan_tenken20 },
  { title: '30. マイコンメータ', physical: 'maikon', align: 'right', render: (r) => r.maikon },
  { title: '31. 配送済フラグ', physical: 'haisousumi_flg', align: 'right', render: (r) => r.haisousumi_flg },
];

const HAISOU_HIKITORI_COLUMNS: ColumnDef<HaisouHikitoriRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細No', physical: 'meisai_no', align: 'right', render: (r) => r.meisai_no },
  { title: '7. 容器番号', physical: 'youki_bangou', render: (r) => r.youki_bangou },
  { title: '8. 引取容器フラグ', physical: 'hikitori_flg', align: 'right', render: (r) => r.hikitori_flg },
];

const HAISOU_TORITUKE_COLUMNS: ColumnDef<HaisouToritukeRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細No', physical: 'meisai_no', align: 'right', render: (r) => r.meisai_no },
  { title: '7. 容器番号', physical: 'youki_bangou', render: (r) => r.youki_bangou },
  { title: '8. 取付容器フラグ', physical: 'torituke_flg', align: 'right', render: (r) => r.torituke_flg },
];

const HAISOU_RIREKI_COLUMNS: ColumnDef<DataHaisouRirekiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細番号', physical: 'meisai_bangou', align: 'right', render: (r) => r.meisai_bangou },
  { title: '7. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '8. 時刻', physical: 'jikoku', render: (r) => r.jikoku },
  { title: '9. 指針', physical: 'sisin', align: 'right', render: (r) => r.sisin },
  { title: '10. 使用量', physical: 'siyouryou', align: 'right', render: (r) => r.siyouryou },
  { title: '11. 履歴印刷フラグ', physical: 'insatsu_flg', align: 'right', render: (r) => r.insatsu_flg },
];

const HAISOU_TORITUKE_RIREKI_COLUMNS: ColumnDef<DataHaisouToritukeRirekiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 配送履歴id', physical: 'haisou_rireki_id', align: 'right', render: (r) => r.haisou_rireki_id },
  { title: '3. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '4. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '5. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '6. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '7. 明細番号', physical: 'meisai_bangou', align: 'right', render: (r) => r.meisai_bangou },
  { title: '8. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '9. 時刻', physical: 'jikoku', render: (r) => r.jikoku },
  { title: '10. 記号', physical: 'kigou', render: (r) => r.kigou },
  { title: '11. 番号', physical: 'bangou', render: (r) => r.bangou },
  { title: '12. 容器番号', physical: 'youki_bangou', render: (r) => r.youki_bangou },
  { title: '13. 履歴印刷フラグ', physical: 'insatsu_flg', align: 'right', render: (r) => r.insatsu_flg },
];

const HAISOU_HIKITORI_RIREKI_COLUMNS: ColumnDef<DataHaisouHikitoriRirekiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 配送履歴id', physical: 'haisou_rireki_id', align: 'right', render: (r) => r.haisou_rireki_id },
  { title: '3. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '4. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '5. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '6. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '7. 明細番号', physical: 'meisai_bangou', align: 'right', render: (r) => r.meisai_bangou },
  { title: '8. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '9. 時刻', physical: 'jikoku', render: (r) => r.jikoku },
  { title: '10. 記号', physical: 'kigou', render: (r) => r.kigou },
  { title: '11. 番号', physical: 'bangou', render: (r) => r.bangou },
  { title: '12. 容器番号', physical: 'youki_bangou', render: (r) => r.youki_bangou },
  { title: '13. 履歴印刷フラグ', physical: 'insatsu_flg', align: 'right', render: (r) => r.insatsu_flg },
];

const NICHIJI_SETTEI_NYUKIN_COLUMNS: ColumnDef<MasterNichijiSetteiNyukinRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 日付', physical: 'hiduke', render: (r) => r.hiduke },
  { title: '3. 担当者コード', physical: 'tantousya_code', align: 'right', render: (r) => r.tantousya_code },
];

const NYUKIN_MEISAI_COLUMNS: ColumnDef<DataNyukinMeisaiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 明細番号', physical: 'meisaibangou', align: 'right', render: (r) => r.meisaibangou },
  { title: '7. 伝票番号', physical: 'denpyoubangou', align: 'right', render: (r) => r.denpyoubangou },
  { title: '8. 入金日付', physical: 'nyukinhiduke', render: (r) => r.nyukinhiduke },
  { title: '9. 入金時刻', physical: 'nyukinjikoku', render: (r) => r.nyukinjikoku },
  { title: '10. 売上担当', physical: 'nyukintantou', align: 'right', render: (r) => r.nyukintantou },
  { title: '11. 入金金額', physical: 'nyukinkingaku', align: 'right', render: (r) => r.nyukinkingaku },
  { title: '12. 入金種別', physical: 'nyukinsyubetu', align: 'right', render: (r) => r.nyukinsyubetu },
  { title: '13. 預り金額', physical: 'azukarikingaku', align: 'right', render: (r) => r.azukarikingaku },
  { title: '14. 釣り銭', physical: 'tsurisen', align: 'right', render: (r) => r.tsurisen },
  { title: '15. 緯度', physical: 'ido', render: (r) => r.ido },
  { title: '16. 経度', physical: 'keido', render: (r) => r.keido },
];

const NYUKIN_RIREKI_COLUMNS: ColumnDef<DataNyukinRirekiRow>[] = [
  { title: '1. id', physical: 'id', align: 'right', render: (r) => r.id },
  { title: '2. 会社コード', physical: 'kaisya_code', align: 'right', render: (r) => r.kaisya_code },
  { title: '3. 地区コード', physical: 'chiku_code', align: 'right', render: (r) => r.chiku_code },
  { title: '4. 顧客コード', physical: 'kokyaku_code', align: 'right', render: (r) => r.kokyaku_code },
  { title: '5. 枝番号', physical: 'eda_bangou', align: 'right', render: (r) => r.eda_bangou },
  { title: '6. 入金日付', physical: 'nyukinhiduke', render: (r) => r.nyukinhiduke },
  { title: '7. 入金時刻', physical: 'nyukinjikoku', render: (r) => r.nyukinjikoku },
  { title: '8. 売上担当', physical: 'nyukintantou', align: 'right', render: (r) => r.nyukintantou },
  { title: '9. 入金金額', physical: 'nyukinkingaku', align: 'right', render: (r) => r.nyukinkingaku },
  { title: '10. 入金種別', physical: 'nyukinsyubetu', align: 'right', render: (r) => r.nyukinsyubetu },
  { title: '11. 預り金額', physical: 'azukarikin', align: 'right', render: (r) => r.azukarikin },
  { title: '12. 釣り銭', physical: 'tsurisen', align: 'right', render: (r) => r.tsurisen },
  { title: '13. 緯度', physical: 'ido', render: (r) => r.ido },
  { title: '14. 経度', physical: 'keido', render: (r) => r.keido },
  { title: '15. 履歴印刷フラグ', physical: 'insatsu_flg', align: 'right', render: (r) => r.insatsu_flg },
];

const PREVIEW_META: Record<PreviewTab, { label: string; fileName: string; emptyLabel: string }> = {
  kokyaku_koyu: {
    label: '顧客マスタ固有（34列）',
    fileName: 'master_kokyaku_koyu.csv',
    emptyLabel: '顧客マスタ固有',
  },
  kokyaku_kihon: {
    label: '顧客マスタ基本（57列）',
    fileName: 'master_kokyaku_kihon.csv',
    emptyLabel: '顧客マスタ基本',
  },
  youki_kousei: {
    label: '容器設置構成（13列）',
    fileName: 'master_youki_kousei.csv',
    emptyLabel: '容器設置構成',
  },
  kaisya: {
    label: '会社マスタ（8列）',
    fileName: 'master_kaisya.csv',
    emptyLabel: '会社マスタ',
  },
  kinyukikan: {
    label: '金融機関マスタ（4列）',
    fileName: 'master_kinyukikan.csv',
    emptyLabel: '金融機関マスタ',
  },
  nichiji_settei: {
    label: '日次設定（3列）',
    fileName: 'master_nichiji_settei.csv',
    emptyLabel: '日次設定',
  },
  nichiji_settei_kenshin: {
    label: '日次設定_検針（8列）',
    fileName: 'master_nichiji_settei_kenshin.csv',
    emptyLabel: '日次設定_検針',
  },
  kenshin_yotei: {
    label: 'ガス検針_検針予定顧客（6列）',
    fileName: 'master_kenshin_yotei.csv',
    emptyLabel: 'ガス検針_検針予定顧客',
  },
  kenshin_konkai: {
    label: 'ガス検針_今回検針（40列）',
    fileName: 'data_kenshin_konkai.csv',
    emptyLabel: 'ガス検針_今回検針',
  },
  kenshin_lease: {
    label: 'ガス検針_リース（9列）',
    fileName: 'master_kenshin_lease.csv',
    emptyLabel: 'ガス検針_リース',
  },
  kenshin_ryoukinhyou: {
    label: 'ガス検針_ガス料金表（23列）',
    fileName: 'master_kenshin_ryoukinhyou.csv',
    emptyLabel: 'ガス検針_ガス料金表',
  },
  kenshin_kako: {
    label: 'ガス検針_検針データ_過去（9列）',
    fileName: 'master_kenshin_kako.csv',
    emptyLabel: 'ガス検針_検針データ_過去',
  },
  kensin_kaisya_comment: {
    label: 'ガス検針_会社コメント（5列）',
    fileName: 'master_kensin_kaisya_comment.csv',
    emptyLabel: 'ガス検針_会社コメント',
  },
  kensin_ryoukin_comment: {
    label: 'ガス検針_料金コメント（5列）',
    fileName: 'master_kensin_ryoukin_comment.csv',
    emptyLabel: 'ガス検針_料金コメント',
  },
  kensin_uriage_meisai: {
    label: 'ガス検針_売上明細（16列）',
    fileName: 'master_kensin_uriage_meisai.csv',
    emptyLabel: 'ガス検針_売上明細',
  },
  kensin_rireki: {
    label: 'ガス検針_検針履歴（18列）',
    fileName: 'data_kensin_rireki.csv',
    emptyLabel: 'ガス検針_検針履歴',
  },
  nichiji_settei_touyu: {
    label: '日次設定_灯油（37列）',
    fileName: 'master_nichiji_settei_touyu.csv',
    emptyLabel: '日次設定_灯油',
  },
  chiketto: {
    label: 'チケットレイアウト（11列）',
    fileName: 'data_chiketto.csv',
    emptyLabel: 'チケットレイアウト',
  },
  touyu_uriage: {
    label: '灯油売上データ（35列）',
    fileName: 'data_touyu_uriage.csv',
    emptyLabel: '灯油売上データ',
  },
  nyukosaki: {
    label: '灯油入庫先情報（3列）',
    fileName: 'master_nyukosaki.csv',
    emptyLabel: '灯油入庫先情報',
  },
  nyuko: {
    label: '入庫データ（8列）',
    fileName: 'data_nyuko.csv',
    emptyLabel: '入庫データ',
  },
  syouhin_kokyaku: {
    label: '商品顧客マスタ（8列）',
    fileName: 'master_syouhin_kokyaku.csv',
    emptyLabel: '商品顧客マスタ',
  },
  tenki: {
    label: '天気マスタ（3列）',
    fileName: 'master_tenki.csv',
    emptyLabel: '天気マスタ',
  },
  nichiji_settei_haisou: {
    label: '配送日次設定（3列）',
    fileName: 'master_nichiji_settei_haisou.csv',
    emptyLabel: '配送日次設定',
  },
  haisou_yotei: {
    label: '配送予定顧客ファイル（6列）',
    fileName: 'master_haisou_yotei.csv',
    emptyLabel: '配送予定顧客ファイル',
  },
  haisou_youki_master: {
    label: '容器マスタ（10列）',
    fileName: 'haisou_youki_master.csv',
    emptyLabel: '容器マスタ',
  },
  haisou_youki_setifile: {
    label: '容器設置ファイル（10列）',
    fileName: 'haisou_youki_setifile.csv',
    emptyLabel: '容器設置ファイル',
  },
  haisou_konkai: {
    label: '配送今回ファイル（31列）',
    fileName: 'haisou_konkai.csv',
    emptyLabel: '配送今回ファイル',
  },
  haisou_hikitori: {
    label: '配送引取容器（8列）',
    fileName: 'haisou_hikitori.csv',
    emptyLabel: '配送引取容器',
  },
  haisou_torituke: {
    label: '配送取付容器（8列）',
    fileName: 'haisou_torituke.csv',
    emptyLabel: '配送取付容器',
  },
  haisou_rireki: {
    label: '配送履歴（11列）',
    fileName: 'data_haisou_rireki.csv',
    emptyLabel: '配送履歴',
  },
  haisou_torituke_rireki: {
    label: '配送取付履歴（13列）',
    fileName: 'data_haisou_torituke_rireki.csv',
    emptyLabel: '配送取付履歴',
  },
  haisou_hikitori_rireki: {
    label: '配送引取履歴（13列）',
    fileName: 'data_haisou_hikitori_rireki.csv',
    emptyLabel: '配送引取履歴',
  },
  nichiji_settei_nyukin: {
    label: '入金日次設定（3列）',
    fileName: 'master_nichiji_settei_nyukin.csv',
    emptyLabel: '入金日次設定',
  },
  nyukin_meisai: {
    label: '今回入金明細ファイル（16列）',
    fileName: 'data_nyukin_meisai.csv',
    emptyLabel: '今回入金明細ファイル',
  },
  nyukin_rireki: {
    label: '入金履歴（15列）',
    fileName: 'data_nyukin_rireki.csv',
    emptyLabel: '入金履歴',
  },
  kouza_furikae: {
    label: '口座振替ファイル（16列）',
    fileName: 'master_kouza_furikae.csv',
    emptyLabel: '口座振替ファイル',
  },
  seikyu_jisseki: {
    label: '請求実績テーブル（12列）',
    fileName: 'master_seikyu_jisseki.csv',
    emptyLabel: '請求実績テーブル',
  },
  kubun: {
    label: '区分テーブル（8列）',
    fileName: 'master_kubun.csv',
    emptyLabel: '区分テーブル',
  },
  hyouji: {
    label: '表示テーブル（5列）',
    fileName: 'master_hyouji.csv',
    emptyLabel: '表示テーブル',
  },
  syouhin: {
    label: '商品マスタ（9列）',
    fileName: 'master_syouhin.csv',
    emptyLabel: '商品マスタ',
  },
};

const TH_CLASS =
  'sticky top-0 z-10 border-r border-b border-slate-200 bg-slate-50 px-2.5 py-2 text-left font-bold whitespace-nowrap align-top';
const TD_CLASS = 'border-r border-b border-slate-200 px-2.5 py-2 text-left align-top whitespace-nowrap';

function parseOptionalInt(text: string): { value: number | null; valid: boolean } {
  const trimmed = text.trim();
  if (!trimmed) {
    return { value: null, valid: true };
  }
  if (!/^-?\d+$/.test(trimmed)) {
    return { value: null, valid: false };
  }
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num)) {
    return { value: null, valid: false };
  }
  return { value: num, valid: true };
}

function parseCodeRange(
  label: string,
  textRange: RangeTextValue,
  limits?: { min?: number; max?: number },
): { range: CodeRange | null; error: string | null } {
  const fromParsed = parseOptionalInt(textRange.from);
  if (!fromParsed.valid) {
    return { range: null, error: `${label}（範囲開始）は整数で入力してください。` };
  }
  const toParsed = parseOptionalInt(textRange.to);
  if (!toParsed.valid) {
    return { range: null, error: `${label}（範囲終了）は整数で入力してください。` };
  }
  if (limits?.min !== undefined) {
    if (fromParsed.value !== null && fromParsed.value < limits.min) {
      return { range: null, error: `${label}（範囲開始）は ${limits.min} 以上で入力してください。` };
    }
    if (toParsed.value !== null && toParsed.value < limits.min) {
      return { range: null, error: `${label}（範囲終了）は ${limits.min} 以上で入力してください。` };
    }
  }
  if (limits?.max !== undefined) {
    if (fromParsed.value !== null && fromParsed.value > limits.max) {
      return { range: null, error: `${label}（範囲開始）は ${limits.max} 以下で入力してください。` };
    }
    if (toParsed.value !== null && toParsed.value > limits.max) {
      return { range: null, error: `${label}（範囲終了）は ${limits.max} 以下で入力してください。` };
    }
  }
  if (
    fromParsed.value !== null &&
    toParsed.value !== null &&
    fromParsed.value > toParsed.value
  ) {
    return { range: null, error: `${label}の開始値は終了値以下を指定してください。` };
  }
  return {
    range: { from: fromParsed.value, to: toParsed.value },
    error: null,
  };
}

function parseStringRange(textRange: RangeTextValue): StringRange {
  const from = textRange.from.trim();
  const to = textRange.to.trim();
  return {
    from: from || null,
    to: to || null,
  };
}

function parseKenshinYearMonth(
  textRange: RangeTextValue,
): { cutoff: KenshinYearMonthCutoff | null; error: string | null } {
  const yearParsed = parseOptionalInt(textRange.from);
  if (!yearParsed.valid) {
    return { cutoff: null, error: '検針年月の西暦年（開始欄）は整数で入力してください。' };
  }
  const monthParsed = parseOptionalInt(textRange.to);
  if (!monthParsed.valid) {
    return { cutoff: null, error: '検針年月の月（終了欄）は 1〜12 の整数で入力してください。' };
  }

  const year = yearParsed.value;
  const month = monthParsed.value;
  if (year === null && month === null) {
    return { cutoff: { year: null, month: null }, error: null };
  }
  if (year === null || month === null) {
    return {
      cutoff: null,
      error: '検針年月は西暦年（開始欄）と月（終了欄）の両方を入力してください。',
    };
  }
  if (year < 1900 || year > 2999) {
    return {
      cutoff: null,
      error: '検針年月の西暦年は 1900〜2999 の整数で入力してください。',
    };
  }
  if (month < 1 || month > 12) {
    return {
      cutoff: null,
      error: '検針年月の月は 1〜12 の整数で入力してください。',
    };
  }
  return { cutoff: { year, month }, error: null };
}

function createConcurrencyLimiter(maxConcurrent: number) {
  let active = 0;
  const queue: Array<() => void> = [];

  return async <T,>(fn: () => Promise<T>): Promise<T> => {
    if (active >= maxConcurrent) {
      await new Promise<void>((resolve) => queue.push(resolve));
    }
    active += 1;
    try {
      return await fn();
    } finally {
      active -= 1;
      const next = queue.shift();
      if (next) {
        next();
      }
    }
  };
}

function renderDataTable<T>(
  columns: ColumnDef<T>[],
  rows: T[],
  keyFn: (row: T, index: number) => string | number,
) {
  return (
    <table className="w-full border-collapse text-[13px]">
      <thead>
        <tr>
          {columns.map((col, i) => (
            <th key={`${col.physical}-${i}`} className={TH_CLASS}>
              {col.title}
              <br />
              <small className="font-medium text-slate-500">{col.physical}</small>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          <tr key={keyFn(row, rowIndex)} className="hover:bg-slate-50">
            {columns.map((col, colIndex) => (
              <td
                key={`${col.physical}-${colIndex}`}
                className={`${TD_CLASS} ${
                  col.align === 'right' ? 'text-right tabular-nums' : ''
                } ${col.muted ? 'text-xs text-slate-400' : ''}`}
              >
                {col.render(row)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function KaisyaExportPanel({
  dbConfig,
  outputDir,
  hhtMdbPath,
  kenshinYoteiOptions,
  onOutputDirChange,
  onHhtMdbPathChange,
  onKenshinYoteiOptionsChange,
}: KaisyaExportPanelProps) {
  const [filterText, setFilterText] = useState<FilterTextState>(INITIAL_FILTER_TEXT);
  const [executeKenshin, setExecuteKenshin] = useState(true);
  const [executeTouyu, setExecuteTouyu] = useState(true);
  const [executeHaisou, setExecuteHaisou] = useState(true);
  const [executeNyukin, setExecuteNyukin] = useState(true);
  const [activeTab, setActiveTab] = useState<PreviewTab>('kokyaku_koyu');
  const [kaisyaPreview, setKaisyaPreview] = useState<PreviewResult | null>(null);
  const [kokyakuPreview, setKokyakuPreview] = useState<KokyakuKoyuPreviewResult | null>(null);
  const [kihonPreview, setKihonPreview] = useState<KokyakuKihonPreviewResult | null>(null);
  const [kinyukikanPreview, setKinyukikanPreview] = useState<KinyukikanPreviewResult | null>(null);
  const [nichijiSetteiPreview, setNichijiSetteiPreview] =
    useState<NichijiSetteiPreviewResult | null>(null);
  const [nichijiSetteiKenshinPreview, setNichijiSetteiKenshinPreview] =
    useState<NichijiSetteiKenshinPreviewResult | null>(null);
  const [kenshinYoteiPreview, setKenshinYoteiPreview] =
    useState<KenshinYoteiPreviewResult | null>(null);
  const [kouzaFurikaePreview, setKouzaFurikaePreview] =
    useState<KouzaFurikaePreviewResult | null>(null);
  const [youkiKouseiPreview, setYoukiKouseiPreview] =
    useState<YoukiKouseiPreviewResult | null>(null);
  const [seikyuJissekiPreview, setSeikyuJissekiPreview] =
    useState<SeikyuJissekiPreviewResult | null>(null);
  const [kubunPreview, setKubunPreview] = useState<KubunPreviewResult | null>(null);
  const [hyoujiPreview, setHyoujiPreview] = useState<HyoujiPreviewResult | null>(null);
  const [syouhinPreview, setSyouhinPreview] = useState<SyouhinPreviewResult | null>(null);
  const [kenshinKonkaiPreview, setKenshinKonkaiPreview] =
    useState<KenshinKonkaiPreviewResult | null>(null);
  const [kenshinLeasePreview, setKenshinLeasePreview] =
    useState<KenshinLeasePreviewResult | null>(null);
  const [kenshinRyoukinhyouPreview, setKenshinRyoukinhyouPreview] =
    useState<KenshinRyoukinhyouPreviewResult | null>(null);
  const [kenshinKakoPreview, setKenshinKakoPreview] =
    useState<KenshinKakoPreviewResult | null>(null);
  const [kensinKaisyaCommentPreview, setKensinKaisyaCommentPreview] =
    useState<KensinKaisyaCommentPreviewResult | null>(null);
  const [kensinRyoukinCommentPreview, setKensinRyoukinCommentPreview] =
    useState<KensinRyoukinCommentPreviewResult | null>(null);
  const [kensinUriageMeisaiPreview, setKensinUriageMeisaiPreview] =
    useState<KensinUriageMeisaiPreviewResult | null>(null);
  const [kensinRirekiPreview, setKensinRirekiPreview] =
    useState<KensinRirekiPreviewResult | null>(null);
  const [nichijiSetteiTouyuPreview, setNichijiSetteiTouyuPreview] =
    useState<NichijiSetteiTouyuPreviewResult | null>(null);
  const [chikettoPreview, setChikettoPreview] = useState<ChikettoPreviewResult | null>(null);
  const [touyuUriagePreview, setTouyuUriagePreview] =
    useState<TouyuUriagePreviewResult | null>(null);
  const [nyukosakiPreview, setNyukosakiPreview] = useState<NyukosakiPreviewResult | null>(null);
  const [nyukoPreview, setNyukoPreview] = useState<NyukoPreviewResult | null>(null);
  const [syouhinKokyakuPreview, setSyouhinKokyakuPreview] =
    useState<SyouhinKokyakuPreviewResult | null>(null);
  const [tenkiPreview, setTenkiPreview] = useState<TenkiPreviewResult | null>(null);
  const [nichijiSetteiHaisouPreview, setNichijiSetteiHaisouPreview] =
    useState<NichijiSetteiHaisouPreviewResult | null>(null);
  const [haisouYoteiPreview, setHaisouYoteiPreview] =
    useState<HaisouYoteiPreviewResult | null>(null);
  const [haisouYoukiMasterPreview, setHaisouYoukiMasterPreview] =
    useState<HaisouYoukiMasterPreviewResult | null>(null);
  const [haisouYoukiSetifilePreview, setHaisouYoukiSetifilePreview] =
    useState<HaisouYoukiSetifilePreviewResult | null>(null);
  const [haisouKonkaiPreview, setHaisouKonkaiPreview] =
    useState<HaisouKonkaiPreviewResult | null>(null);
  const [haisouHikitoriPreview, setHaisouHikitoriPreview] =
    useState<HaisouHikitoriPreviewResult | null>(null);
  const [haisouToritukePreview, setHaisouToritukePreview] =
    useState<HaisouToritukePreviewResult | null>(null);
  const [haisouRirekiPreview, setHaisouRirekiPreview] =
    useState<HaisouRirekiPreviewResult | null>(null);
  const [haisouToritukeRirekiPreview, setHaisouToritukeRirekiPreview] =
    useState<HaisouToritukeRirekiPreviewResult | null>(null);
  const [haisouHikitoriRirekiPreview, setHaisouHikitoriRirekiPreview] =
    useState<HaisouHikitoriRirekiPreviewResult | null>(null);
  const [nichijiSetteiNyukinPreview, setNichijiSetteiNyukinPreview] =
    useState<NichijiSetteiNyukinPreviewResult | null>(null);
  const [nyukinMeisaiPreview, setNyukinMeisaiPreview] =
    useState<NyukinMeisaiPreviewResult | null>(null);
  const [nyukinRirekiPreview, setNyukinRirekiPreview] =
    useState<NyukinRirekiPreviewResult | null>(null);
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (!isPreviewModalOpen) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsPreviewModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPreviewModalOpen]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sqliteResult, setSqliteResult] = useState<SqliteExportResult | null>(null);
  const [wifiResetKey, setWifiResetKey] = useState(0);

  const parsedFilter = useMemo<{
    filter: CustomerExportFilter | null;
    error: string | null;
  }>(() => {
    const kaisya = parseCodeRange('会社コード', filterText.kaisyaCode);
    if (!kaisya.range) return { filter: null, error: kaisya.error };

    const chiku = parseCodeRange('地区コード', filterText.chikuCode);
    if (!chiku.range) return { filter: null, error: chiku.error };

    const kokyaku = parseCodeRange('顧客コード', filterText.kokyakuCode);
    if (!kokyaku.range) return { filter: null, error: kokyaku.error };

    const eda = parseCodeRange('枝番号', filterText.edaBangou);
    if (!eda.range) return { filter: null, error: eda.error };

    const haisouCenter = parseCodeRange('配送センター', filterText.haisouCenter, {
      min: 0,
      max: 255,
    });
    if (!haisouCenter.range) return { filter: null, error: haisouCenter.error };

    const tantousya = parseCodeRange('担当者コード', filterText.tantousyaCode);
    if (!tantousya.range) return { filter: null, error: tantousya.error };

    const kenshinNengetu = parseKenshinYearMonth(filterText.kenshinNengetu);
    if (!kenshinNengetu.cutoff) return { filter: null, error: kenshinNengetu.error };

    const kensinYoteibi = parseCodeRange('検針予定日', filterText.kensinYoteibi, {
      min: 0,
      max: 99,
    });
    if (!kensinYoteibi.range) return { filter: null, error: kensinYoteibi.error };

    const seikyuSimebi = parseCodeRange('請求締日', filterText.seikyuSimebi, {
      min: 0,
      max: 99,
    });
    if (!seikyuSimebi.range) return { filter: null, error: seikyuSimebi.error };

    return {
      filter: {
        kaisyaCode: kaisya.range,
        chikuCode: chiku.range,
        kokyakuCode: kokyaku.range,
        edaBangou: eda.range,
        haisouCenter: haisouCenter.range,
        tantousyaCode: tantousya.range,
        kensinJyunro: parseStringRange(filterText.kensinJyunro),
        kenshinNengetu: kenshinNengetu.cutoff,
        kensinYoteibi: kensinYoteibi.range,
        seikyuSimebi: seikyuSimebi.range,
        excludeDeleted: true,
      },
      error: null,
    };
  }, [filterText]);

  const updateRange = (key: FilterKey, next: RangeTextValue) => {
    setFilterText((prev) => ({ ...prev, [key]: next }));
  };

  const updateKenshinYoteiOption = (key: keyof KenshinYoteiOptions, checked: boolean) => {
    onKenshinYoteiOptionsChange({ ...kenshinYoteiOptions, [key]: checked });
  };

  const handleClearRange = () => {
    setFilterText(INITIAL_FILTER_TEXT);
    setErrorMessage(null);
  };

  const handleFilterRangeKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter') {
      return;
    }
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      return;
    }
    const target = event.target;
    if (!(target instanceof HTMLInputElement)) {
      return;
    }
    const inputs = Array.from(
      event.currentTarget.querySelectorAll<HTMLInputElement>('input[type="text"]'),
    );
    const currentIndex = inputs.indexOf(target);
    if (currentIndex === -1) {
      return;
    }
    const nextIndex = event.shiftKey ? currentIndex - 1 : currentIndex + 1;
    event.preventDefault();
    if (nextIndex >= 0 && nextIndex < inputs.length) {
      const nextInput = inputs[nextIndex];
      nextInput.focus();
      nextInput.select();
    }
  };

  const handlePreview = async (showCompletionDialog = true): Promise<boolean> => {
    let succeeded = false;
    const run = async (): Promise<void> => {
      setErrorMessage(null);
    if (!parsedFilter.filter) {
      setErrorMessage(parsedFilter.error);
      return;
    }

    const filter = parsedFilter.filter;
    if (
      executeKenshin &&
      (filter.kenshinNengetu.year === null || filter.kenshinNengetu.month === null)
    ) {
      setErrorMessage('検針業務を実行する場合は「検針年月（年・月）」の両方を入力してください。');
      return;
    }

    setIsLoadingPreview(true);
    try {
      const runLimited = createConcurrencyLimiter(3);
      const skippedRes = Promise.resolve({ ok: true as const, data: { rows: [], totalCount: 0 } });
      const [
        kaisyaRes,
        kokyakuRes,
        kihonRes,
        kinyukikanRes,
        nichijiSetteiRes,
        nichijiSetteiKenshinRes,
        kenshinYoteiRes,
        kenshinKonkaiRes,
        kenshinLeaseRes,
        kenshinRyoukinhyouRes,
        kenshinKakoRes,
        kensinKaisyaCommentRes,
        kensinRyoukinCommentRes,
        kensinUriageMeisaiRes,
        kensinRirekiRes,
        nichijiSetteiTouyuRes,
        chikettoRes,
        touyuUriageRes,
        nyukosakiRes,
        nyukoRes,
        syouhinKokyakuRes,
        tenkiRes,
        nichijiSetteiHaisouRes,
        haisouYoteiRes,
        haisouYoukiMasterRes,
        haisouYoukiSetifileRes,
        haisouKonkaiRes,
        haisouHikitoriRes,
        haisouToritukeRes,
        haisouRirekiRes,
        haisouToritukeRirekiRes,
        haisouHikitoriRirekiRes,
        nichijiSetteiNyukinRes,
        nyukinMeisaiRes,
        nyukinRirekiRes,
        kouzaFurikaeRes,
        youkiKouseiRes,
        seikyuJissekiRes,
        kubunRes,
        hyoujiRes,
        syouhinRes,
      ] = await Promise.all([
        runLimited(() =>
          window.electronAPI.previewKaisya(dbConfig, {
            codeFrom: filter.kaisyaCode.from,
            codeTo: filter.kaisyaCode.to,
            excludeDeleted: filter.excludeDeleted,
          }),
        ),
        runLimited(() => window.electronAPI.previewKokyakuKoyu(dbConfig, filter)),
        runLimited(() => window.electronAPI.previewKokyakuKihon(dbConfig, filter)),
        runLimited(() => window.electronAPI.previewKinyukikan(dbConfig, filter.excludeDeleted)),
        window.electronAPI.previewNichijiSettei(),
        executeKenshin
          ? runLimited(() => window.electronAPI.previewNichijiSetteiKenshin(dbConfig))
          : skippedRes,
        executeKenshin
          ? runLimited(() =>
              window.electronAPI.previewKenshinYotei(dbConfig, filter, kenshinYoteiOptions),
            )
          : skippedRes,
        executeKenshin
          ? runLimited(() =>
              window.electronAPI.previewKenshinKonkai(dbConfig, filter, kenshinYoteiOptions),
            )
          : skippedRes,
        executeKenshin
          ? runLimited(() => window.electronAPI.previewKenshinLease(dbConfig, filter))
          : skippedRes,
        executeKenshin
          ? runLimited(() => window.electronAPI.previewKenshinRyoukinhyou(dbConfig))
          : skippedRes,
        executeKenshin
          ? runLimited(() => window.electronAPI.previewKenshinKako(dbConfig, filter))
          : skippedRes,
        executeKenshin
          ? runLimited(() => window.electronAPI.previewKensinKaisyaComment(hhtMdbPath))
          : skippedRes,
        executeKenshin
          ? runLimited(() => window.electronAPI.previewKensinRyoukinComment(hhtMdbPath))
          : skippedRes,
        executeKenshin
          ? runLimited(() => window.electronAPI.previewKensinUriageMeisai(dbConfig, filter))
          : skippedRes,
        executeKenshin
          ? window.electronAPI.previewKensinRireki()
          : skippedRes,
        executeTouyu
          ? window.electronAPI.previewNichijiSetteiTouyu()
          : skippedRes,
        executeTouyu
          ? window.electronAPI.previewChiketto()
          : skippedRes,
        executeTouyu
          ? window.electronAPI.previewTouyuUriage()
          : skippedRes,
        executeTouyu
          ? runLimited(() => window.electronAPI.previewNyukosaki(dbConfig))
          : skippedRes,
        executeTouyu
          ? window.electronAPI.previewNyuko()
          : skippedRes,
        executeTouyu
          ? runLimited(() => window.electronAPI.previewSyouhinKokyaku(dbConfig))
          : skippedRes,
        executeTouyu
          ? window.electronAPI.previewTenki()
          : skippedRes,
        executeHaisou
          ? window.electronAPI.previewNichijiSetteiHaisou()
          : skippedRes,
        executeHaisou
          ? runLimited(() => window.electronAPI.previewHaisouYotei(dbConfig))
          : skippedRes,
        executeHaisou
          ? runLimited(() => window.electronAPI.previewHaisouYoukiMaster(dbConfig))
          : skippedRes,
        executeHaisou
          ? runLimited(() => window.electronAPI.previewHaisouYoukiSetifile(dbConfig))
          : skippedRes,
        executeHaisou
          ? window.electronAPI.previewHaisouKonkai()
          : skippedRes,
        executeHaisou
          ? runLimited(() => window.electronAPI.previewHaisouHikitori(dbConfig))
          : skippedRes,
        executeHaisou
          ? window.electronAPI.previewHaisouTorituke()
          : skippedRes,
        executeHaisou
          ? window.electronAPI.previewHaisouRireki()
          : skippedRes,
        executeHaisou
          ? window.electronAPI.previewHaisouToritukeRireki()
          : skippedRes,
        executeHaisou
          ? window.electronAPI.previewHaisouHikitoriRireki()
          : skippedRes,
        executeNyukin
          ? window.electronAPI.previewNichijiSetteiNyukin()
          : skippedRes,
        executeNyukin
          ? window.electronAPI.previewNyukinMeisai()
          : skippedRes,
        executeNyukin
          ? window.electronAPI.previewNyukinRireki()
          : skippedRes,
        runLimited(() => window.electronAPI.previewKouzaFurikae(dbConfig, filter)),
        runLimited(() => window.electronAPI.previewYoukiKousei(dbConfig, filter)),
        runLimited(() => window.electronAPI.previewSeikyuJisseki(dbConfig, filter)),
        runLimited(() => window.electronAPI.previewKubun(dbConfig, filter.excludeDeleted)),
        runLimited(() => window.electronAPI.previewHyouji(dbConfig, filter.excludeDeleted)),
        runLimited(() => window.electronAPI.previewSyouhin(dbConfig, filter.excludeDeleted)),
      ]);

      if (!kaisyaRes.ok) {
        setErrorMessage(`会社マスタ抽出エラー: ${kaisyaRes.error}`);
        return;
      }
      if (!kokyakuRes.ok) {
        setErrorMessage(`顧客マスタ固有抽出エラー: ${kokyakuRes.error}`);
        return;
      }
      if (!kihonRes.ok) {
        setErrorMessage(`顧客マスタ基本抽出エラー: ${kihonRes.error}`);
        return;
      }
      if (!kinyukikanRes.ok) {
        setErrorMessage(`金融機関マスタ抽出エラー: ${kinyukikanRes.error}`);
        return;
      }
      if (!nichijiSetteiRes.ok) {
        setErrorMessage(`日次設定生成エラー: ${nichijiSetteiRes.error}`);
        return;
      }
      if (!nichijiSetteiKenshinRes.ok) {
        setErrorMessage(`日次設定_検針抽出エラー: ${nichijiSetteiKenshinRes.error}`);
        return;
      }
      if (!kenshinYoteiRes.ok) {
        setErrorMessage(`ガス検針_検針予定顧客抽出エラー: ${kenshinYoteiRes.error}`);
        return;
      }
      if (!kenshinKonkaiRes.ok) {
        setErrorMessage(`ガス検針_今回検針抽出エラー: ${kenshinKonkaiRes.error}`);
        return;
      }
      if (!kenshinLeaseRes.ok) {
        setErrorMessage(`ガス検針_リース抽出エラー: ${kenshinLeaseRes.error}`);
        return;
      }
      if (!kenshinRyoukinhyouRes.ok) {
        setErrorMessage(`ガス検針_ガス料金表抽出エラー: ${kenshinRyoukinhyouRes.error}`);
        return;
      }
      if (!kenshinKakoRes.ok) {
        setErrorMessage(`ガス検針_検針データ_過去抽出エラー: ${kenshinKakoRes.error}`);
        return;
      }
      if (!kensinKaisyaCommentRes.ok) {
        setErrorMessage(`ガス検針_会社コメント抽出エラー: ${kensinKaisyaCommentRes.error}`);
        return;
      }
      if (!kensinRyoukinCommentRes.ok) {
        setErrorMessage(`ガス検針_料金コメント抽出エラー: ${kensinRyoukinCommentRes.error}`);
        return;
      }
      if (!kensinUriageMeisaiRes.ok) {
        setErrorMessage(`ガス検針_売上明細抽出エラー: ${kensinUriageMeisaiRes.error}`);
        return;
      }
      if (!kensinRirekiRes.ok) {
        setErrorMessage(`ガス検針_検針履歴生成エラー: ${kensinRirekiRes.error}`);
        return;
      }
      if (!nichijiSetteiTouyuRes.ok) {
        setErrorMessage(`日次設定_灯油生成エラー: ${nichijiSetteiTouyuRes.error}`);
        return;
      }
      if (!chikettoRes.ok) {
        setErrorMessage(`チケットレイアウト生成エラー: ${chikettoRes.error}`);
        return;
      }
      if (!touyuUriageRes.ok) {
        setErrorMessage(`灯油売上データ生成エラー: ${touyuUriageRes.error}`);
        return;
      }
      if (!nyukosakiRes.ok) {
        setErrorMessage(`灯油入庫先情報抽出エラー: ${nyukosakiRes.error}`);
        return;
      }
      if (!nyukoRes.ok) {
        setErrorMessage(`入庫データ生成エラー: ${nyukoRes.error}`);
        return;
      }
      if (!syouhinKokyakuRes.ok) {
        setErrorMessage(`商品顧客マスタ抽出エラー: ${syouhinKokyakuRes.error}`);
        return;
      }
      if (!tenkiRes.ok) {
        setErrorMessage(`天気マスタ生成エラー: ${tenkiRes.error}`);
        return;
      }
      if (!nichijiSetteiHaisouRes.ok) {
        setErrorMessage(`配送日次設定生成エラー: ${nichijiSetteiHaisouRes.error}`);
        return;
      }
      if (!haisouYoteiRes.ok) {
        setErrorMessage(`配送予定顧客ファイル抽出エラー: ${haisouYoteiRes.error}`);
        return;
      }
      if (!haisouYoukiMasterRes.ok) {
        setErrorMessage(`容器マスタ抽出エラー: ${haisouYoukiMasterRes.error}`);
        return;
      }
      if (!haisouYoukiSetifileRes.ok) {
        setErrorMessage(`容器設置ファイル抽出エラー: ${haisouYoukiSetifileRes.error}`);
        return;
      }
      if (!haisouKonkaiRes.ok) {
        setErrorMessage(`配送今回ファイル生成エラー: ${haisouKonkaiRes.error}`);
        return;
      }
      if (!haisouHikitoriRes.ok) {
        setErrorMessage(`配送引取容器抽出エラー: ${haisouHikitoriRes.error}`);
        return;
      }
      if (!haisouToritukeRes.ok) {
        setErrorMessage(`配送取付容器生成エラー: ${haisouToritukeRes.error}`);
        return;
      }
      if (!haisouRirekiRes.ok) {
        setErrorMessage(`配送履歴生成エラー: ${haisouRirekiRes.error}`);
        return;
      }
      if (!haisouToritukeRirekiRes.ok) {
        setErrorMessage(`配送取付履歴生成エラー: ${haisouToritukeRirekiRes.error}`);
        return;
      }
      if (!haisouHikitoriRirekiRes.ok) {
        setErrorMessage(`配送引取履歴生成エラー: ${haisouHikitoriRirekiRes.error}`);
        return;
      }
      if (!nichijiSetteiNyukinRes.ok) {
        setErrorMessage(`入金日次設定生成エラー: ${nichijiSetteiNyukinRes.error}`);
        return;
      }
      if (!nyukinMeisaiRes.ok) {
        setErrorMessage(`今回入金明細ファイル生成エラー: ${nyukinMeisaiRes.error}`);
        return;
      }
      if (!nyukinRirekiRes.ok) {
        setErrorMessage(`入金履歴生成エラー: ${nyukinRirekiRes.error}`);
        return;
      }
      if (!kouzaFurikaeRes.ok) {
        setErrorMessage(`口座振替ファイル抽出エラー: ${kouzaFurikaeRes.error}`);
        return;
      }
      if (!youkiKouseiRes.ok) {
        setErrorMessage(`容器設置構成抽出エラー: ${youkiKouseiRes.error}`);
        return;
      }
      if (!seikyuJissekiRes.ok) {
        setErrorMessage(`請求実績テーブル抽出エラー: ${seikyuJissekiRes.error}`);
        return;
      }
      if (!kubunRes.ok) {
        setErrorMessage(`区分テーブル抽出エラー: ${kubunRes.error}`);
        return;
      }
      if (!hyoujiRes.ok) {
        setErrorMessage(`表示テーブル抽出エラー: ${hyoujiRes.error}`);
        return;
      }
      if (!syouhinRes.ok) {
        setErrorMessage(`商品マスタ抽出エラー: ${syouhinRes.error}`);
        return;
      }

      setKaisyaPreview(kaisyaRes.data);
      setKokyakuPreview(kokyakuRes.data);
      setKihonPreview(kihonRes.data);
      setKinyukikanPreview(kinyukikanRes.data);
      setNichijiSetteiPreview(nichijiSetteiRes.data);
      setNichijiSetteiKenshinPreview(nichijiSetteiKenshinRes.data);
      setKenshinYoteiPreview(kenshinYoteiRes.data);
      setKenshinKonkaiPreview(kenshinKonkaiRes.data);
      setKenshinLeasePreview(kenshinLeaseRes.data);
      setKenshinRyoukinhyouPreview(kenshinRyoukinhyouRes.data);
      setKenshinKakoPreview(kenshinKakoRes.data);
      setKensinKaisyaCommentPreview(kensinKaisyaCommentRes.data);
      setKensinRyoukinCommentPreview(kensinRyoukinCommentRes.data);
      setKensinUriageMeisaiPreview(kensinUriageMeisaiRes.data);
      setKensinRirekiPreview(kensinRirekiRes.data);
      setNichijiSetteiTouyuPreview(nichijiSetteiTouyuRes.data);
      setChikettoPreview(chikettoRes.data);
      setTouyuUriagePreview(touyuUriageRes.data);
      setNyukosakiPreview(nyukosakiRes.data);
      setNyukoPreview(nyukoRes.data);
      setSyouhinKokyakuPreview(syouhinKokyakuRes.data);
      setTenkiPreview(tenkiRes.data);
      setNichijiSetteiHaisouPreview(nichijiSetteiHaisouRes.data);
      setHaisouYoteiPreview(haisouYoteiRes.data);
      setHaisouYoukiMasterPreview(haisouYoukiMasterRes.data);
      setHaisouYoukiSetifilePreview(haisouYoukiSetifileRes.data);
      setHaisouKonkaiPreview(haisouKonkaiRes.data);
      setHaisouHikitoriPreview(haisouHikitoriRes.data);
      setHaisouToritukePreview(haisouToritukeRes.data);
      setHaisouRirekiPreview(haisouRirekiRes.data);
      setHaisouToritukeRirekiPreview(haisouToritukeRirekiRes.data);
      setHaisouHikitoriRirekiPreview(haisouHikitoriRirekiRes.data);
      setNichijiSetteiNyukinPreview(nichijiSetteiNyukinRes.data);
      setNyukinMeisaiPreview(nyukinMeisaiRes.data);
      setNyukinRirekiPreview(nyukinRirekiRes.data);
      setKouzaFurikaePreview(kouzaFurikaeRes.data);
      setYoukiKouseiPreview(youkiKouseiRes.data);
      setSeikyuJissekiPreview(seikyuJissekiRes.data);
      setKubunPreview(kubunRes.data);
      setHyoujiPreview(hyoujiRes.data);
      setSyouhinPreview(syouhinRes.data);

      const baseRows =
        kaisyaRes.data.totalCount +
        kokyakuRes.data.totalCount +
        kihonRes.data.totalCount +
        kinyukikanRes.data.totalCount +
        nichijiSetteiRes.data.totalCount +
        kouzaFurikaeRes.data.totalCount +
        youkiKouseiRes.data.totalCount +
        seikyuJissekiRes.data.totalCount +
        kubunRes.data.totalCount +
        hyoujiRes.data.totalCount +
        syouhinRes.data.totalCount;
      const kenshinRows = executeKenshin
        ? nichijiSetteiKenshinRes.data.totalCount +
          kenshinYoteiRes.data.totalCount +
          kenshinKonkaiRes.data.totalCount +
          kenshinLeaseRes.data.totalCount +
          kenshinRyoukinhyouRes.data.totalCount +
          kenshinKakoRes.data.totalCount +
          kensinKaisyaCommentRes.data.totalCount +
          kensinRyoukinCommentRes.data.totalCount +
          kensinUriageMeisaiRes.data.totalCount +
          kensinRirekiRes.data.totalCount
        : 0;
      const touyuRows = executeTouyu
        ? nichijiSetteiTouyuRes.data.totalCount +
          chikettoRes.data.totalCount +
          touyuUriageRes.data.totalCount +
          nyukosakiRes.data.totalCount +
          nyukoRes.data.totalCount +
          syouhinKokyakuRes.data.totalCount +
          tenkiRes.data.totalCount
        : 0;
      const haisouRows = executeHaisou
        ? nichijiSetteiHaisouRes.data.totalCount +
          haisouYoteiRes.data.totalCount +
          haisouYoukiMasterRes.data.totalCount +
          haisouYoukiSetifileRes.data.totalCount +
          haisouKonkaiRes.data.totalCount +
          haisouHikitoriRes.data.totalCount +
          haisouToritukeRes.data.totalCount +
          haisouRirekiRes.data.totalCount +
          haisouToritukeRirekiRes.data.totalCount +
          haisouHikitoriRirekiRes.data.totalCount
        : 0;
      const nyukinRows = executeNyukin
        ? nichijiSetteiNyukinRes.data.totalCount +
          nyukinMeisaiRes.data.totalCount +
          nyukinRirekiRes.data.totalCount
        : 0;
      const targetTableCount =
        11 +
        (executeKenshin ? 10 : 0) +
        (executeTouyu ? 7 : 0) +
        (executeHaisou ? 10 : 0) +
        (executeNyukin ? 3 : 0);
      const totalRows = baseRows + kenshinRows + touyuRows + haisouRows + nyukinRows;
      const detailLines = [
        `対象テーブル: ${targetTableCount} テーブル（合計 ${totalRows.toLocaleString()} 件）`,
        `顧客マスタ固有: ${kokyakuRes.data.totalCount.toLocaleString()} 件 / 顧客マスタ基本: ${kihonRes.data.totalCount.toLocaleString()} 件`,
        ...(executeKenshin
          ? [`ガス検針_検針予定顧客: ${kenshinYoteiRes.data.totalCount.toLocaleString()} 件`]
          : []),
        ...(executeTouyu
          ? [
              `灯油入庫先情報: ${nyukosakiRes.data.totalCount.toLocaleString()} 件 / 商品顧客マスタ: ${syouhinKokyakuRes.data.totalCount.toLocaleString()} 件`,
            ]
          : []),
        ...(executeHaisou
          ? [
              `配送予定顧客ファイル: ${haisouYoteiRes.data.totalCount.toLocaleString()} 件 / 容器マスタ: ${haisouYoukiMasterRes.data.totalCount.toLocaleString()} 件 / 容器設置ファイル: ${haisouYoukiSetifileRes.data.totalCount.toLocaleString()} 件`,
            ]
          : []),
        ...(executeNyukin
          ? [
              `入金日次設定: ${nichijiSetteiNyukinRes.data.totalCount.toLocaleString()} 件`,
            ]
          : []),
      ];

      succeeded = true;
      if (showCompletionDialog) {
        await window.electronAPI.showMessageBox({
          type: 'info',
          title: 'データ抽出完了',
          message: 'データ抽出が完了しました。',
          detail: detailLines.join('\n'),
        });
      }
    } finally {
      setIsLoadingPreview(false);
    }
    };
    await run();
    return succeeded;
  };

  const handleSelectMdbFile = async () => {
    setErrorMessage(null);
    const res = await window.electronAPI.selectMdbFile(hhtMdbPath);
    if (!res.ok) {
      setErrorMessage(res.error);
      return;
    }
    if (res.data) {
      onHhtMdbPathChange(res.data);
    }
  };

  const handleSelectFolder = async () => {
    setErrorMessage(null);
    const res = await window.electronAPI.selectOutputFolder(outputDir);
    if (!res.ok) {
      setErrorMessage(res.error);
      return;
    }
    if (res.data) {
      onOutputDirChange(res.data);
    }
  };

  const handleExport = async () => {
    setErrorMessage(null);
    setSqliteResult(null);

    if (!parsedFilter.filter) {
      setErrorMessage(parsedFilter.error);
      return;
    }
    if (
      executeKenshin &&
      (parsedFilter.filter.kenshinNengetu.year === null ||
        parsedFilter.filter.kenshinNengetu.month === null)
    ) {
      setErrorMessage('検針業務を実行する場合は「検針年月（年・月）」の両方を入力してください。');
      return;
    }
    if (!outputDir.trim()) {
      setErrorMessage('保存先フォルダを選択してください。');
      return;
    }

    const previewOk = await handlePreview(false);
    if (!previewOk) {
      return;
    }

    setIsExporting(true);
    try {
      await window.electronAPI.stopWifiShare().catch(() => undefined);
      setWifiResetKey((prev) => prev + 1);
      const res = await window.electronAPI.exportDataCsv({
        config: dbConfig,
        filter: parsedFilter.filter,
        outputDir: outputDir.trim(),
        target: 'both',
        executeKenshin,
        executeTouyu,
        executeHaisou,
        executeNyukin,
        kenshinYoteiOptions,
        hhtMdbPath,
      });
      if (!res.ok) {
        setErrorMessage(res.error);
        return;
      }
      setSqliteResult(res.data.sqlite ?? null);

      const exportDetailLines = [
        `出力先フォルダ: ${outputDir.trim()}`,
        `CSV出力: ${res.data.items.length} ファイル`,
        ...(res.data.sqlite
          ? [
              `SQLite (${res.data.sqlite.fileName}): 全 ${res.data.sqlite.tableCount} テーブル / 計 ${res.data.sqlite.totalRowCount.toLocaleString()} 件`,
            ]
          : []),
      ];

      await window.electronAPI.showMessageBox({
        type: 'info',
        title: 'データ作成完了',
        message: 'CSVファイル・SQLiteデータベースの作成が完了しました。',
        detail: exportDetailLines.join('\n'),
      });
    } finally {
      setIsExporting(false);
    }
  };

  const isBusy = isLoadingPreview || isExporting;

  const previewMap = {
    kaisya: kaisyaPreview,
    kokyaku_koyu: kokyakuPreview,
    kokyaku_kihon: kihonPreview,
    kinyukikan: kinyukikanPreview,
    nichiji_settei: nichijiSetteiPreview,
    nichiji_settei_kenshin: nichijiSetteiKenshinPreview,
    kenshin_yotei: kenshinYoteiPreview,
    kenshin_konkai: kenshinKonkaiPreview,
    kenshin_lease: kenshinLeasePreview,
    kenshin_ryoukinhyou: kenshinRyoukinhyouPreview,
    kenshin_kako: kenshinKakoPreview,
    kensin_kaisya_comment: kensinKaisyaCommentPreview,
    kensin_ryoukin_comment: kensinRyoukinCommentPreview,
    kensin_uriage_meisai: kensinUriageMeisaiPreview,
    kensin_rireki: kensinRirekiPreview,
    nichiji_settei_touyu: nichijiSetteiTouyuPreview,
    chiketto: chikettoPreview,
    touyu_uriage: touyuUriagePreview,
    nyukosaki: nyukosakiPreview,
    nyuko: nyukoPreview,
    syouhin_kokyaku: syouhinKokyakuPreview,
    tenki: tenkiPreview,
    nichiji_settei_haisou: nichijiSetteiHaisouPreview,
    haisou_yotei: haisouYoteiPreview,
    haisou_youki_master: haisouYoukiMasterPreview,
    haisou_youki_setifile: haisouYoukiSetifilePreview,
    haisou_konkai: haisouKonkaiPreview,
    haisou_hikitori: haisouHikitoriPreview,
    haisou_torituke: haisouToritukePreview,
    haisou_rireki: haisouRirekiPreview,
    haisou_torituke_rireki: haisouToritukeRirekiPreview,
    haisou_hikitori_rireki: haisouHikitoriRirekiPreview,
    nichiji_settei_nyukin: nichijiSetteiNyukinPreview,
    nyukin_meisai: nyukinMeisaiPreview,
    nyukin_rireki: nyukinRirekiPreview,
    kouza_furikae: kouzaFurikaePreview,
    youki_kousei: youkiKouseiPreview,
    seikyu_jisseki: seikyuJissekiPreview,
    kubun: kubunPreview,
    hyouji: hyoujiPreview,
    syouhin: syouhinPreview,
  };
  const activePreview = previewMap[activeTab];
  const activePreviewCount = activePreview?.totalCount ?? null;
  const activePreviewDisplayed = activePreview?.rows.length ?? 0;

  const renderActivePreviewTable = () => {
    switch (activeTab) {
      case 'kaisya':
        return renderDataTable(KAISYA_COLUMNS, kaisyaPreview!.rows, (r) => r.id);
      case 'kokyaku_koyu':
        return renderDataTable(KOKYAKU_KOYU_COLUMNS, kokyakuPreview!.rows, (r) => r.id);
      case 'kokyaku_kihon':
        return renderDataTable(KOKYAKU_KIHON_COLUMNS, kihonPreview!.rows, (r) => r.id);
      case 'kinyukikan':
        return renderDataTable(KINYUKIKAN_COLUMNS, kinyukikanPreview!.rows, (r) => r.id);
      case 'nichiji_settei':
        return renderDataTable(NICHIJI_SETTEI_COLUMNS, nichijiSetteiPreview!.rows, (r) => r.id);
      case 'nichiji_settei_kenshin':
        return renderDataTable(
          NICHIJI_SETTEI_KENSHIN_COLUMNS,
          nichijiSetteiKenshinPreview!.rows,
          (r) => r.id,
        );
      case 'kenshin_yotei':
        return renderDataTable(KENSHIN_YOTEI_COLUMNS, kenshinYoteiPreview!.rows, (r) => r.id);
      case 'kenshin_konkai':
        return renderDataTable(KENSHIN_KONKAI_COLUMNS, kenshinKonkaiPreview!.rows, (r) => r.id);
      case 'kenshin_lease':
        return renderDataTable(KENSHIN_LEASE_COLUMNS, kenshinLeasePreview!.rows, (r) => r.id);
      case 'kenshin_ryoukinhyou':
        return renderDataTable(
          KENSHIN_RYOUKINHYOU_COLUMNS,
          kenshinRyoukinhyouPreview!.rows,
          (r) => r.id,
        );
      case 'kenshin_kako':
        return renderDataTable(KENSHIN_KAKO_COLUMNS, kenshinKakoPreview!.rows, (r) => r.id);
      case 'kensin_kaisya_comment':
        return renderDataTable(
          KENSIN_KAISYA_COMMENT_COLUMNS,
          kensinKaisyaCommentPreview!.rows,
          (r) => r.id,
        );
      case 'kensin_ryoukin_comment':
        return renderDataTable(
          KENSIN_RYOUKIN_COMMENT_COLUMNS,
          kensinRyoukinCommentPreview!.rows,
          (r) => r.id,
        );
      case 'kensin_uriage_meisai':
        return renderDataTable(
          KENSIN_URIAGE_MEISAI_COLUMNS,
          kensinUriageMeisaiPreview!.rows,
          (r) => r.id,
        );
      case 'kensin_rireki':
        return renderDataTable(KENSIN_RIREKI_COLUMNS, kensinRirekiPreview!.rows, (r) => r.id);
      case 'nichiji_settei_touyu':
        return renderDataTable(
          NICHIJI_SETTEI_TOUYU_COLUMNS,
          nichijiSetteiTouyuPreview!.rows,
          (r) => r.id,
        );
      case 'chiketto':
        return renderDataTable(CHIKETTO_COLUMNS, chikettoPreview!.rows, (r) => r.id);
      case 'touyu_uriage':
        return renderDataTable(TOUYU_URIAGE_COLUMNS, touyuUriagePreview!.rows, (r) => r.id);
      case 'nyukosaki':
        return renderDataTable(NYUKOSAKI_COLUMNS, nyukosakiPreview!.rows, (r) => r.id);
      case 'nyuko':
        return renderDataTable(NYUKO_COLUMNS, nyukoPreview!.rows, (r) => r.id);
      case 'syouhin_kokyaku':
        return renderDataTable(SYOUHIN_KOKYAKU_COLUMNS, syouhinKokyakuPreview!.rows, (r) => r.id);
      case 'tenki':
        return renderDataTable(TENKI_COLUMNS, tenkiPreview!.rows, (r) => r.id);
      case 'nichiji_settei_haisou':
        return renderDataTable(
          NICHIJI_SETTEI_HAISOU_COLUMNS,
          nichijiSetteiHaisouPreview!.rows,
          (r) => r.id,
        );
      case 'haisou_yotei':
        return renderDataTable(HAISOU_YOTEI_COLUMNS, haisouYoteiPreview!.rows, (r) => r.id);
      case 'haisou_youki_master':
        return renderDataTable(
          HAISOU_YOUKI_MASTER_COLUMNS,
          haisouYoukiMasterPreview!.rows,
          (r) => r.id,
        );
      case 'haisou_youki_setifile':
        return renderDataTable(
          HAISOU_YOUKI_SETIFILE_COLUMNS,
          haisouYoukiSetifilePreview!.rows,
          (r) => r.id,
        );
      case 'haisou_konkai':
        return renderDataTable(HAISOU_KONKAI_COLUMNS, haisouKonkaiPreview!.rows, (r) => r.id);
      case 'haisou_hikitori':
        return renderDataTable(HAISOU_HIKITORI_COLUMNS, haisouHikitoriPreview!.rows, (r) => r.id);
      case 'haisou_torituke':
        return renderDataTable(HAISOU_TORITUKE_COLUMNS, haisouToritukePreview!.rows, (r) => r.id);
      case 'haisou_rireki':
        return renderDataTable(HAISOU_RIREKI_COLUMNS, haisouRirekiPreview!.rows, (r) => r.id);
      case 'haisou_torituke_rireki':
        return renderDataTable(
          HAISOU_TORITUKE_RIREKI_COLUMNS,
          haisouToritukeRirekiPreview!.rows,
          (r) => r.id,
        );
      case 'haisou_hikitori_rireki':
        return renderDataTable(
          HAISOU_HIKITORI_RIREKI_COLUMNS,
          haisouHikitoriRirekiPreview!.rows,
          (r) => r.id,
        );
      case 'nichiji_settei_nyukin':
        return renderDataTable(
          NICHIJI_SETTEI_NYUKIN_COLUMNS,
          nichijiSetteiNyukinPreview!.rows,
          (r) => r.id,
        );
      case 'nyukin_meisai':
        return renderDataTable(NYUKIN_MEISAI_COLUMNS, nyukinMeisaiPreview!.rows, (r) => r.id);
      case 'nyukin_rireki':
        return renderDataTable(NYUKIN_RIREKI_COLUMNS, nyukinRirekiPreview!.rows, (r) => r.id);
      case 'kouza_furikae':
        return renderDataTable(KOUZA_FURIKAE_COLUMNS, kouzaFurikaePreview!.rows, (r) => r.id);
      case 'youki_kousei':
        return renderDataTable(YOUKI_KOUSEI_COLUMNS, youkiKouseiPreview!.rows, (r) => r.id);
      case 'seikyu_jisseki':
        return renderDataTable(SEIKYU_JISSEKI_COLUMNS, seikyuJissekiPreview!.rows, (r) => r.id);
      case 'kubun':
        return renderDataTable(KUBUN_COLUMNS, kubunPreview!.rows, (r) => r.id);
      case 'hyouji':
        return renderDataTable(HYOUJI_COLUMNS, hyoujiPreview!.rows, (r) => r.id);
      case 'syouhin':
        return renderDataTable(SYOUHIN_COLUMNS, syouhinPreview!.rows, (r) => r.id);
    }
  };

  return (
    <>
      <section className={CARD_CLASS}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="m-0 text-[15px] font-bold">抽出条件（範囲指定）</h2>
            <p className="mt-1 mb-0 text-[12.5px] text-slate-600">
              未入力の項目は条件なし、片側のみ入力した場合は以上／以下で絞り込みます。
            </p>
          </div>
          <button type="button" className={BTN_GHOST} onClick={handleClearRange} disabled={isBusy}>
            範囲指定条件クリア
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 items-stretch gap-4 md:grid-cols-[minmax(0,1fr)_350px]">
          <div
            className="flex min-w-0 flex-col gap-1.5"
            onKeyDown={handleFilterRangeKeyDown}
          >
            {FILTER_FIELDS.map((field) => (
              <RangeFilterField
                key={field.key}
                label={field.label}
                //note={field.note}
                value={filterText[field.key]}
                fromPlaceholder={field.fromPlaceholder}
                toPlaceholder={field.toPlaceholder}
                separator={field.separator}
                fromSuffix={field.fromSuffix}
                toSuffix={field.toSuffix}
                inputMode={field.inputMode}
                fromAriaLabel={field.fromAriaLabel}
                toAriaLabel={field.toAriaLabel}
                onChange={(next) => updateRange(field.key, next)}
              />
            ))}
          </div>

          <fieldset
            disabled={!executeKenshin || isBusy}
            className={`flex min-w-0 flex-col justify-between rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 transition-opacity ${
              executeKenshin ? 'opacity-100' : 'opacity-50'
            }`}
          >
            <legend className="px-1 text-xs font-semibold text-slate-700">
              検針業務オプション（検針予定顧客 出力条件2・HHT.MDB 指定）
            </legend>
            <div className="flex flex-col gap-2">
              {KENSHIN_YOTEI_OPTION_FIELDS.map((opt) => (
                <label
                  key={opt.key}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-[12.5px] text-slate-700"
                >
                  <input
                    type="checkbox"
                    checked={kenshinYoteiOptions[opt.key]}
                    onChange={(e) => updateKenshinYoteiOption(opt.key, e.target.checked)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>

            <div className="mt-3 border-t border-slate-200 pt-2.5">
              <label className="flex flex-col gap-1">
                <span className="text-xs font-semibold text-slate-700">
                  コメント用 HHT.MDB ファイル（会社コメント・料金コメント読込元）
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    className={`${INPUT_CLASS} min-w-0 flex-1`}
                    value={hhtMdbPath}
                    onChange={(e) => onHhtMdbPathChange(e.target.value)}
                    placeholder="例: C:\RELIEFA\HHT.MDB"
                  />
                  <button
                    type="button"
                    className={BTN_SECONDARY}
                    onClick={() => void handleSelectMdbFile()}
                    disabled={!executeKenshin || isBusy}
                  >
                    参照...
                  </button>
                  <button
                    type="button"
                    className={BTN_GHOST}
                    onClick={() => onHhtMdbPathChange('')}
                    disabled={!executeKenshin || isBusy || !hhtMdbPath}
                  >
                    クリア
                  </button>
                </div>
                <span className="text-[11.5px] text-slate-500">
                  未設定時は会社コメント・料金コメントを0件（空CSV）で出力します。
                </span>
              </label>
            </div>
          </fieldset>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px]">
              <input
                type="checkbox"
                checked={executeKenshin}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setExecuteKenshin(checked);
                  if (!checked) {
                    setNichijiSetteiKenshinPreview(null);
                    setKenshinYoteiPreview(null);
                    setKenshinKonkaiPreview(null);
                    setKenshinLeasePreview(null);
                    setKenshinRyoukinhyouPreview(null);
                    setKenshinKakoPreview(null);
                    setKensinKaisyaCommentPreview(null);
                    setKensinRyoukinCommentPreview(null);
                    setKensinUriageMeisaiPreview(null);
                    setKensinRirekiPreview(null);
                  }
                }}
              />
              <span>検針業務を実行する（日次設定_検針・ガス検針関連ファイルを作成）</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px]">
              <input
                type="checkbox"
                checked={executeTouyu}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setExecuteTouyu(checked);
                  if (!checked) {
                    setNichijiSetteiTouyuPreview(null);
                    setChikettoPreview(null);
                    setTouyuUriagePreview(null);
                    setNyukosakiPreview(null);
                    setNyukoPreview(null);
                    setSyouhinKokyakuPreview(null);
                    setTenkiPreview(null);
                  }
                }}
              />
              <span>灯油業務を実行する（日次設定_灯油・灯油関連ファイルを作成）</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px]">
              <input
                type="checkbox"
                checked={executeHaisou}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setExecuteHaisou(checked);
                  if (!checked) {
                    setNichijiSetteiHaisouPreview(null);
                    setHaisouYoteiPreview(null);
                    setHaisouYoukiMasterPreview(null);
                    setHaisouYoukiSetifilePreview(null);
                    setHaisouKonkaiPreview(null);
                    setHaisouHikitoriPreview(null);
                    setHaisouToritukePreview(null);
                    setHaisouRirekiPreview(null);
                    setHaisouToritukeRirekiPreview(null);
                    setHaisouHikitoriRirekiPreview(null);
                  }
                }}
              />
              <span>ガス容器配送業務を実行する（配送日次設定・ガス容器配送関連ファイルを作成）</span>
            </label>

            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[13px]">
              <input
                type="checkbox"
                checked={executeNyukin}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setExecuteNyukin(checked);
                  if (!checked) {
                    setNichijiSetteiNyukinPreview(null);
                    setNyukinMeisaiPreview(null);
                    setNyukinRirekiPreview(null);
                  }
                }}
              />
              <span>入金業務を実行する（入金日次設定・入金関連ファイルを作成）</span>
            </label>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-3 rounded-md border border-red-300 bg-red-50 px-3.5 py-2.5 text-red-800">
            <div className="text-[13.5px] font-semibold">{errorMessage}</div>
          </div>
        )}
      </section>

      {isPreviewModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="データ抽出プレビュー"
          onClick={() => setIsPreviewModalOpen(false)}
        >
          <section
            className={`${CARD_CLASS} flex max-h-[90vh] w-full max-w-6xl flex-col shadow-xl`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
              <h2 className="m-0 text-[15px] font-bold text-slate-900">データ抽出プレビュー</h2>
              <button
                type="button"
                className={BTN_GHOST}
                onClick={() => setIsPreviewModalOpen(false)}
              >
                閉じる
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex max-h-40 flex-wrap items-center gap-2 overflow-y-auto pr-1">
            {(
              [
                'kokyaku_koyu',
                'kokyaku_kihon',
                'youki_kousei',
                'kaisya',
                'kinyukikan',
                'nichiji_settei',
                'nichiji_settei_kenshin',
                'kenshin_yotei',
                'kenshin_konkai',
                'kenshin_lease',
                'kenshin_ryoukinhyou',
                'kenshin_kako',
                'kensin_kaisya_comment',
                'kensin_ryoukin_comment',
                'kensin_uriage_meisai',
                'kensin_rireki',
                'nichiji_settei_touyu',
                'chiketto',
                'touyu_uriage',
                'nyukosaki',
                'nyuko',
                'syouhin_kokyaku',
                'tenki',
                'nichiji_settei_haisou',
                'haisou_yotei',
                'haisou_youki_master',
                'haisou_youki_setifile',
                'haisou_konkai',
                'haisou_hikitori',
                'haisou_torituke',
                'haisou_rireki',
                'haisou_torituke_rireki',
                'haisou_hikitori_rireki',
                'nichiji_settei_nyukin',
                'nyukin_meisai',
                'nyukin_rireki',
                'kouza_furikae',
                'seikyu_jisseki',
                'kubun',
                'hyouji',
                'syouhin',
              ] as PreviewTab[]
            ).map((tabKey) => {
              const tabPreview = previewMap[tabKey];
              const isSelected = activeTab === tabKey;
              const isExcluded =
                (KENSHIN_ONLY_TABS.has(tabKey) && !executeKenshin) ||
                (TOUYU_ONLY_TABS.has(tabKey) && !executeTouyu) ||
                (HAISOU_ONLY_TABS.has(tabKey) && !executeHaisou) ||
                (NYUKIN_ONLY_TABS.has(tabKey) && !executeNyukin);
              return (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[13px] font-semibold transition-colors ${
                    isSelected
                      ? 'border-blue-700 bg-blue-700 text-white'
                      : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <span>{PREVIEW_META[tabKey].label}</span>
                  {isExcluded ? (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                        isSelected
                          ? 'bg-blue-800 text-blue-100'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      対象外
                    </span>
                  ) : (
                    tabPreview && (
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                          isSelected
                            ? 'bg-blue-800 text-blue-100'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {tabPreview.totalCount.toLocaleString()}件
                      </span>
                    )
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 text-[12.5px] text-slate-600">
            <span>
              出力仕様:{' '}
              <code className={CODE_CHIP_CLASS}>{PREVIEW_META[activeTab].fileName}</code> ／ UTF-8
              (BOMあり) ／ CRLF ／ ヘッダーなし
            </span>
            {activePreviewCount !== null && (
              <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                {activePreviewCount > activePreviewDisplayed
                  ? `全 ${activePreviewCount.toLocaleString()} 件（先頭 ${MAX_PREVIEW_ROWS} 件を表示）`
                  : `抽出件数: ${activePreviewCount.toLocaleString()} 件`}
              </span>
            )}
          </div>
            </div>

            <div className="mt-3 min-h-0 flex-1 overflow-auto rounded-md border border-slate-200">
              {KENSHIN_ONLY_TABS.has(activeTab) && !executeKenshin ? (
                <div className="px-4 py-9 text-center text-slate-600">
                  「検針業務を実行する（日次設定_検針・ガス検針関連ファイルを作成）」がチェック OFF のため出力対象外です。
                </div>
              ) : TOUYU_ONLY_TABS.has(activeTab) && !executeTouyu ? (
                <div className="px-4 py-9 text-center text-slate-600">
                  「灯油業務を実行する（日次設定_灯油・灯油関連ファイルを作成）」がチェック OFF のため出力対象外です。
                </div>
              ) : HAISOU_ONLY_TABS.has(activeTab) && !executeHaisou ? (
                <div className="px-4 py-9 text-center text-slate-600">
                  「ガス容器配送業務を実行する（配送日次設定・ガス容器配送関連ファイルを作成）」がチェック OFF のため出力対象外です。
                </div>
              ) : NYUKIN_ONLY_TABS.has(activeTab) && !executeNyukin ? (
                <div className="px-4 py-9 text-center text-slate-600">
                  「入金業務を実行する（入金日次設定・入金関連ファイルを作成）」がチェック OFF のため出力対象外です。
                </div>
              ) : activePreview === null ? (
                <div className="px-4 py-9 text-center text-slate-600">
                  「データ作成開始」を押すと、{PREVIEW_META[activeTab].emptyLabel}の一覧が表示されます。
                </div>
              ) : EMPTY_BY_SPEC_TABS.has(activeTab) ? (
                <div className="px-4 py-9 text-center text-slate-600">
                  {PREVIEW_META[activeTab].emptyLabel}は仕様通り 0 件（空の CSV）で出力されます。
                </div>
              ) : activePreview.rows.length === 0 ? (
                <div className="px-4 py-9 text-center text-slate-600">
                  指定された条件に一致する{PREVIEW_META[activeTab].emptyLabel}がありませんでした。
                </div>
              ) : (
                renderActivePreviewTable()
              )}
            </div>
          </section>
        </div>
      )}

      <section className={CARD_CLASS}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="m-0 text-[15px] font-bold">CSV・SQLiteデータベース出力・Android端末への受け渡し</h2>
            <p className="mt-1 mb-0 text-[12.5px] text-slate-600">
              指定フォルダへ CSV ファイル群と SQLite3 データベース（<code className={CODE_CHIP_CLASS}>RELIEF.db</code>・既存時は削除して新規作成）を同時に作成します。作成後、USBケーブルで接続した Android 端末へコピーしてください（CSV・SQLite ともプレビュー上限なしで全件出力します）。
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3">
          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-slate-600">保存先フォルダ</span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                className={INPUT_CLASS}
                value={outputDir}
                onChange={(e) => onOutputDirChange(e.target.value)}
                placeholder="C:\Users\...\Documents"
              />
              <button
                type="button"
                className={BTN_SECONDARY}
                onClick={() => void handleSelectFolder()}
                disabled={isBusy}
              >
                フォルダ選択...
              </button>
            </div>
          </label>

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              className={BTN_SECONDARY}
              onClick={() => setIsPreviewModalOpen(true)}
              disabled={isBusy}
            >
              プレビューを表示
            </button>
            <button
              type="button"
              className={BTN_PRIMARY_LG}
              onClick={() => void handleExport()}
              disabled={isBusy}
            >
              {isLoadingPreview ? '抽出中...' : isExporting ? '作成中...' : 'データ作成開始'}
            </button>
          </div>
        </div>

        <WifiShareSection
          sqliteFilePath={sqliteResult?.filePath ?? null}
          disabled={isBusy}
          externalResetKey={wifiResetKey}
        />
      </section>
    </>
  );
}
