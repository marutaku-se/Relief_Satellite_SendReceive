import type { MasterKenshinRyoukinhyouRow } from '../../shared/types';
import {
  normalizeBitOrZero,
  normalizeIntOrZero,
  normalizeNumberOrZero,
  normalizeText,
} from './valueNormalizer';

export const MASTER_KENSHIN_RYOUKINHYOU_CSV_FILENAME = 'master_kenshin_ryoukinhyou.csv';

export interface SqlServerKenshinRyoukinhyouRecord {
  kaisya_code: number | null | undefined;
  shiten_code: number | null | undefined;
  syouhin_code: string | null | undefined;
  ryoukin_number: number | null | undefined;
  meisai_number: number | null | undefined;
  sikou_kaisibi: string | null | undefined;
  sikou_syuryou: string | null | undefined;
  kingaku_hasukubun: number | null | undefined;
  kingaku_hasuichi: number | null | undefined;
  syouhizei_hasukubun: number | null | undefined;
  syouhizei_hasuiti: number | null | undefined;
  hasu_housiki: number | null | undefined;
  hanikeisan_flg: boolean | number | null | undefined;
  kihon_ryoukin: number | null | undefined;
  setubi_siyouryoukin: number | null | undefined;
  nebiki_ryoukin: number | null | undefined;
  nebiki_ritu: number | null | undefined;
  siyouryou_hani_kaisi: number | null | undefined;
  siyouryou_hani_syuryou: number | null | undefined;
  tanka: number | null | undefined;
  nebiki_tanak: number | null | undefined;
  nebiki_ritu_tanka: number | null | undefined;
}

/**
 * SQL Server [dbo].[TD-料金テーブル] のレコードを
 * Android SQLite3 master_kenshin_ryoukinhyou 用の行データ（全23列）へ変換する。
 */
export function mapSqlRecordToKenshinRyoukinhyou(
  record: SqlServerKenshinRyoukinhyouRecord,
  index = 0,
): MasterKenshinRyoukinhyouRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    shiten_code: normalizeIntOrZero(record.shiten_code),
    syouhin_code: normalizeText(record.syouhin_code),
    ryoukin_number: normalizeIntOrZero(record.ryoukin_number),
    meisai_number: normalizeIntOrZero(record.meisai_number),
    sikou_kaisibi: normalizeText(record.sikou_kaisibi),
    sikou_syuryou: normalizeText(record.sikou_syuryou),
    kingaku_hasukubun: normalizeIntOrZero(record.kingaku_hasukubun),
    kingaku_hasuichi: normalizeIntOrZero(record.kingaku_hasuichi),
    syouhizei_hasukubun: normalizeIntOrZero(record.syouhizei_hasukubun),
    syouhizei_hasuiti: normalizeIntOrZero(record.syouhizei_hasuiti),
    hasu_housiki: normalizeIntOrZero(record.hasu_housiki),
    hanikeisan_flg: normalizeBitOrZero(record.hanikeisan_flg),
    kihon_ryoukin: normalizeNumberOrZero(record.kihon_ryoukin),
    setubi_siyouryoukin: normalizeNumberOrZero(record.setubi_siyouryoukin),
    nebiki_ryoukin: normalizeNumberOrZero(record.nebiki_ryoukin),
    nebiki_ritu: normalizeNumberOrZero(record.nebiki_ritu),
    siyouryou_hani_kaisi: normalizeNumberOrZero(record.siyouryou_hani_kaisi),
    siyouryou_hani_syuryou: normalizeNumberOrZero(record.siyouryou_hani_syuryou),
    tanka: normalizeNumberOrZero(record.tanka),
    nebiki_tanak: normalizeNumberOrZero(record.nebiki_tanak),
    nebiki_ritu_tanka: normalizeNumberOrZero(record.nebiki_ritu_tanka),
  };
}

/**
 * MasterKenshinRyoukinhyouRow を CSV 1行分のセル配列（23列）へ変換する。
 */
export function toKenshinRyoukinhyouCsvCells(row: MasterKenshinRyoukinhyouRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.shiten_code),
    row.syouhin_code,
    String(row.ryoukin_number),
    String(row.meisai_number),
    row.sikou_kaisibi,
    row.sikou_syuryou,
    String(row.kingaku_hasukubun),
    String(row.kingaku_hasuichi),
    String(row.syouhizei_hasukubun),
    String(row.syouhizei_hasuiti),
    String(row.hasu_housiki),
    String(row.hanikeisan_flg),
    String(row.kihon_ryoukin),
    String(row.setubi_siyouryoukin),
    String(row.nebiki_ryoukin),
    String(row.nebiki_ritu),
    String(row.siyouryou_hani_kaisi),
    String(row.siyouryou_hani_syuryou),
    String(row.tanka),
    String(row.nebiki_tanak),
    String(row.nebiki_ritu_tanka),
  ];
}
