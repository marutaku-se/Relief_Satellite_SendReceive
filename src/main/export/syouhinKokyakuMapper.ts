import type { MasterSyouhinKokyakuRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeNumberOrZero, normalizeText } from './valueNormalizer';

export const MASTER_SYOUHIN_KOKYAKU_CSV_FILENAME = 'master_syouhin_kokyaku.csv';

export interface SqlServerSyouhinKokyakuRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  syouhincode: string | null | undefined;
  tanka1: number | null | undefined;
  tanka2: number | null | undefined;
}

/**
 * SQL Server [dbo].[TA-顧客マスタ06(単価)] のレコードを
 * Android SQLite3 master_syouhin_kokyaku 用の行データ（全8列）へ変換する。
 */
export function mapSqlRecordToSyouhinKokyaku(
  record: SqlServerSyouhinKokyakuRecord,
  index = 0,
): MasterSyouhinKokyakuRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    syouhincode: normalizeText(record.syouhincode),
    tanka1: normalizeNumberOrZero(record.tanka1),
    tanka2: normalizeNumberOrZero(record.tanka2),
  };
}

/**
 * MasterSyouhinKokyakuRow を CSV 1行分のセル配列（全8列）へ変換する。
 */
export function toSyouhinKokyakuCsvCells(row: MasterSyouhinKokyakuRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    row.syouhincode,
    String(row.tanka1),
    String(row.tanka2),
  ];
}
