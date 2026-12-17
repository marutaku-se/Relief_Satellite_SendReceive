import type { MasterNyukosakiRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export const MASTER_NYUKOSAKI_CSV_FILENAME = 'master_nyukosaki.csv';

export interface SqlServerNyukosakiRecord {
  ukeiresakicd: number | null | undefined;
  ukeiresakimei: string | null | undefined;
}

/**
 * SQL Server [dbo].[TD-表示テーブル] (表示区分=10) のレコードを
 * Android SQLite3 master_nyukosaki 用の行データ（全3列）へ変換する。
 */
export function mapSqlRecordToNyukosaki(
  record: SqlServerNyukosakiRecord,
  index = 0,
): MasterNyukosakiRow {
  return {
    id: index + 1,
    ukeiresakicd: normalizeIntOrZero(record.ukeiresakicd),
    ukeiresakimei: normalizeText(record.ukeiresakimei),
  };
}

/**
 * MasterNyukosakiRow を CSV 1行分のセル配列（全3列）へ変換する。
 */
export function toNyukosakiCsvCells(row: MasterNyukosakiRow): string[] {
  return [String(row.id), String(row.ukeiresakicd), row.ukeiresakimei];
}
