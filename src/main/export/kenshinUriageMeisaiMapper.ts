import type { MasterKensinUriageMeisaiRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeNumberOrZero, normalizeText } from './valueNormalizer';

export const MASTER_KENSIN_URIAGE_MEISAI_CSV_FILENAME = 'master_kensin_uriage_meisai.csv';

export interface SqlServerKensinUriageMeisaiRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  meisai_bangou: number | null | undefined;
  hiduke: string | null | undefined;
  syouhin_code: string | null | undefined;
  syouhin_mei: string | null | undefined;
  kingaku: number | null | undefined;
  syouhizei: number | null | undefined;
  suryou: number | null | undefined;
  syouhizeiritu: number | null | undefined;
  keigenzeiritu: number | null | undefined;
  nyukin_kingaku: number | null | undefined;
  seikyukoushin_hiduke: string | null | undefined;
}

/**
 * SQL Server [dbo].[TB-売上入金ジャーナル2(月次)] のレコードを
 * Android SQLite3 master_kensin_uriage_meisai 用の行データ（全16列）へ変換する。
 */
export function mapSqlRecordToKensinUriageMeisai(
  record: SqlServerKensinUriageMeisaiRecord,
  index = 0,
): MasterKensinUriageMeisaiRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    meisai_bangou: normalizeIntOrZero(record.meisai_bangou),
    hiduke: normalizeText(record.hiduke),
    syouhin_code: normalizeText(record.syouhin_code),
    syouhin_mei: normalizeText(record.syouhin_mei),
    kingaku: normalizeIntOrZero(record.kingaku),
    syouhizei: normalizeIntOrZero(record.syouhizei),
    suryou: normalizeNumberOrZero(record.suryou),
    syouhizeiritu: normalizeNumberOrZero(record.syouhizeiritu),
    keigenzeiritu: normalizeIntOrZero(record.keigenzeiritu),
    nyukin_kingaku: normalizeIntOrZero(record.nyukin_kingaku),
    seikyukoushin_hiduke: normalizeText(record.seikyukoushin_hiduke),
  };
}

/**
 * MasterKensinUriageMeisaiRow を CSV 1行分のセル配列（16列）へ変換する。
 */
export function toKensinUriageMeisaiCsvCells(row: MasterKensinUriageMeisaiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisai_bangou),
    row.hiduke,
    row.syouhin_code,
    row.syouhin_mei,
    String(row.kingaku),
    String(row.syouhizei),
    String(row.suryou),
    String(row.syouhizeiritu),
    String(row.keigenzeiritu),
    String(row.nyukin_kingaku),
    row.seikyukoushin_hiduke,
  ];
}
