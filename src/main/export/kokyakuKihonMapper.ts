import type { MasterKokyakuKihonRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeNumberOrZero, normalizeText } from './valueNormalizer';

export interface SqlServerKokyakuKihonRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  kyoukyu_kubun: number | null | undefined;
  youto_kubun: number | null | undefined;
  sisetsu_kubun: number | null | undefined;
  cyousatenkenhyou_bangou: number | null | undefined;
  hoan_senta: number | null | undefined;
  hoan_tantousya: number | null | undefined;
  hanbaiten_kyori: number | null | undefined;
  daikibo_insyokuten: number | null | undefined;
  kenchiku_kubun: number | null | undefined;
  kensin_tantousya: number | null | undefined;
  haisousenta_kubun: number | null | undefined;
  haisou_tantousya: number | null | undefined;
  kensin_hiduke: string | null | undefined;
  kensin_sisin: number | null | undefined;
  kensin_sisin2: number | null | undefined;
  kensin_sisin3: number | null | undefined;
  kensin_sisin4: number | null | undefined;
  kensin_sisin5: number | null | undefined;
  kensin_syouryou: number | null | undefined;
  kensin_hiatari: number | null | undefined;
  metakirikae_hiduke: string | null | undefined;
  kyumeta_sisin: number | null | undefined;
  sinmeta_sisin: number | null | undefined;
  kyumeta_siyouryou: number | null | undefined;
  mater_kansan: number | null | undefined;
  haiburiddo_kubun: number | null | undefined;
  kaiheisen_kubun: number | null | undefined;
  kaiheisen_hiduke: string | null | undefined;
  kaiheisen_sisin: number | null | undefined;
  ryoukin_no: number | null | undefined;
  keiyaku_tanka1: number | null | undefined;
  kihon_ryoukin: number | null | undefined;
  kensin_jyunro: string | null | undefined;
  haisou_jyunro: string | null | undefined;
  kanigas_kubun: number | null | undefined;
  syutyukanshi_kubun: number | null | undefined;
  haisou_houshiki: number | null | undefined;
  koukan_kubun: number | null | undefined;
  haisou_tantousya_code: number | null | undefined;
  haisou_oya_code: string | null | undefined;
  haisou_kubun: number | null | undefined;
  haisouhyou_insatsu_kubun: number | null | undefined;
  haisou_shiji_kubun: number | null | undefined;
  haisou_hiduke: string | null | undefined;
  haisou_shishin: number | null | undefined;
  haisou_shiyouryou: number | null | undefined;
  haisou_1nichi_siyou: number | null | undefined;
  haisou_yoteibi: string | null | undefined;
  haisou_yosoushishin: number | null | undefined;
  haisou_yosou_1nichi_siyou: number | null | undefined;
  gasukirebi: string | null | undefined;
  gasukire_shishin: number | null | undefined;
}

export const MASTER_KOKYAKU_KIHON_CSV_FILENAME = 'master_kokyaku_kihon.csv';

/**
 * SQL Server [dbo].[TA-顧客マスタ02(基本)] 等から取得したレコードを
 * Android SQLite3 master_kokyaku_kihon 用（全57列）の行データへ変換する。
 */
export function mapSqlRecordToKokyakuKihon(
  record: SqlServerKokyakuKihonRecord,
  index = 0,
): MasterKokyakuKihonRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    kyoukyu_kubun: normalizeIntOrZero(record.kyoukyu_kubun),
    youto_kubun: normalizeIntOrZero(record.youto_kubun),
    sisetsu_kubun: normalizeIntOrZero(record.sisetsu_kubun),
    cyousatenkenhyou_bangou: normalizeIntOrZero(record.cyousatenkenhyou_bangou),
    hoan_senta: normalizeIntOrZero(record.hoan_senta),
    hoan_tantousya: normalizeIntOrZero(record.hoan_tantousya),
    hanbaiten_kyori: normalizeIntOrZero(record.hanbaiten_kyori),
    daikibo_insyokuten: normalizeIntOrZero(record.daikibo_insyokuten),
    kenchiku_kubun: normalizeIntOrZero(record.kenchiku_kubun),
    kensin_tantousya: normalizeIntOrZero(record.kensin_tantousya),
    haisousenta_kubun: normalizeIntOrZero(record.haisousenta_kubun),
    haisou_tantousya: normalizeIntOrZero(record.haisou_tantousya),
    kensin_hiduke: normalizeText(record.kensin_hiduke),
    kensin_sisin: normalizeNumberOrZero(record.kensin_sisin),
    kensin_sisin2: normalizeNumberOrZero(record.kensin_sisin2),
    kensin_sisin3: normalizeNumberOrZero(record.kensin_sisin3),
    kensin_sisin4: normalizeNumberOrZero(record.kensin_sisin4),
    kensin_sisin5: normalizeNumberOrZero(record.kensin_sisin5),
    kensin_syouryou: normalizeNumberOrZero(record.kensin_syouryou),
    kensin_hiatari: normalizeNumberOrZero(record.kensin_hiatari),
    metakirikae_hiduke: normalizeText(record.metakirikae_hiduke),
    kyumeta_sisin: normalizeNumberOrZero(record.kyumeta_sisin),
    sinmeta_sisin: normalizeNumberOrZero(record.sinmeta_sisin),
    kyumeta_siyouryou: normalizeNumberOrZero(record.kyumeta_siyouryou),
    mater_kansan: normalizeNumberOrZero(record.mater_kansan),
    haiburiddo_kubun: normalizeIntOrZero(record.haiburiddo_kubun),
    kaiheisen_kubun: normalizeIntOrZero(record.kaiheisen_kubun),
    kaiheisen_hiduke: normalizeText(record.kaiheisen_hiduke),
    kaiheisen_sisin: normalizeNumberOrZero(record.kaiheisen_sisin),
    ryoukin_no: normalizeIntOrZero(record.ryoukin_no),
    keiyaku_tanka1: normalizeNumberOrZero(record.keiyaku_tanka1),
    kihon_ryoukin: normalizeNumberOrZero(record.kihon_ryoukin),
    kensin_jyunro: normalizeText(record.kensin_jyunro),
    haisou_jyunro: normalizeText(record.haisou_jyunro),
    kanigas_kubun: normalizeIntOrZero(record.kanigas_kubun),
    syutyukanshi_kubun: normalizeIntOrZero(record.syutyukanshi_kubun),
    haisou_houshiki: normalizeIntOrZero(record.haisou_houshiki),
    koukan_kubun: normalizeIntOrZero(record.koukan_kubun),
    haisou_tantousya_code: normalizeIntOrZero(record.haisou_tantousya_code),
    haisou_oya_code: normalizeText(record.haisou_oya_code),
    haisou_kubun: normalizeIntOrZero(record.haisou_kubun),
    haisouhyou_insatsu_kubun: normalizeIntOrZero(record.haisouhyou_insatsu_kubun),
    haisou_shiji_kubun: normalizeIntOrZero(record.haisou_shiji_kubun),
    haisou_hiduke: normalizeText(record.haisou_hiduke),
    haisou_shishin: normalizeNumberOrZero(record.haisou_shishin),
    haisou_shiyouryou: normalizeNumberOrZero(record.haisou_shiyouryou),
    haisou_1nichi_siyou: normalizeNumberOrZero(record.haisou_1nichi_siyou),
    haisou_yoteibi: normalizeText(record.haisou_yoteibi),
    haisou_yosoushishin: normalizeNumberOrZero(record.haisou_yosoushishin),
    haisou_yosou_1nichi_siyou: normalizeNumberOrZero(record.haisou_yosou_1nichi_siyou),
    gasukirebi: normalizeText(record.gasukirebi),
    gasukire_shishin: normalizeNumberOrZero(record.gasukire_shishin),
  };
}

/**
 * MasterKokyakuKihonRow をヘッダーなし CSV 出力用のセル配列（全57列）へ変換する。
 */
export function toKokyakuKihonCsvCells(row: MasterKokyakuKihonRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.kyoukyu_kubun),
    String(row.youto_kubun),
    String(row.sisetsu_kubun),
    String(row.cyousatenkenhyou_bangou),
    String(row.hoan_senta),
    String(row.hoan_tantousya),
    String(row.hanbaiten_kyori),
    String(row.daikibo_insyokuten),
    String(row.kenchiku_kubun),
    String(row.kensin_tantousya),
    String(row.haisousenta_kubun),
    String(row.haisou_tantousya),
    row.kensin_hiduke,
    String(row.kensin_sisin),
    String(row.kensin_sisin2),
    String(row.kensin_sisin3),
    String(row.kensin_sisin4),
    String(row.kensin_sisin5),
    String(row.kensin_syouryou),
    String(row.kensin_hiatari),
    row.metakirikae_hiduke,
    String(row.kyumeta_sisin),
    String(row.sinmeta_sisin),
    String(row.kyumeta_siyouryou),
    String(row.mater_kansan),
    String(row.haiburiddo_kubun),
    String(row.kaiheisen_kubun),
    row.kaiheisen_hiduke,
    String(row.kaiheisen_sisin),
    String(row.ryoukin_no),
    String(row.keiyaku_tanka1),
    String(row.kihon_ryoukin),
    row.kensin_jyunro,
    row.haisou_jyunro,
    String(row.kanigas_kubun),
    String(row.syutyukanshi_kubun),
    String(row.haisou_houshiki),
    String(row.koukan_kubun),
    String(row.haisou_tantousya_code),
    row.haisou_oya_code,
    String(row.haisou_kubun),
    String(row.haisouhyou_insatsu_kubun),
    String(row.haisou_shiji_kubun),
    row.haisou_hiduke,
    String(row.haisou_shishin),
    String(row.haisou_shiyouryou),
    String(row.haisou_1nichi_siyou),
    row.haisou_yoteibi,
    String(row.haisou_yosoushishin),
    String(row.haisou_yosou_1nichi_siyou),
    row.gasukirebi,
    String(row.gasukire_shishin),
  ];
}
