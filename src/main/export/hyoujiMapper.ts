import type { MasterHyoujiRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export interface SqlServerHyoujiRecord {
  hyouji_kubun: number | null | undefined;
  hyouji_code: number | null | undefined;
  hyoujimei1: string | null | undefined;
  hyoujimei2: string | null | undefined;
}

export const MASTER_HYOUJI_CSV_FILENAME = 'master_hyouji.csv';

/**
 * SQL Server [dbo].[TD-表示テーブル] のレコードを
 * Android SQLite3 master_hyouji 用の行データ（全5列）へ変換する。
 * id は抽出順の1始まりの連番を付与する。
 */
export function mapSqlRecordToHyouji(
  record: SqlServerHyoujiRecord,
  index = 0,
): MasterHyoujiRow {
  return {
    id: index + 1,
    hyouji_kubun: normalizeIntOrZero(record.hyouji_kubun),
    hyouji_code: normalizeIntOrZero(record.hyouji_code),
    hyoujimei1: normalizeText(record.hyoujimei1),
    hyoujimei2: normalizeText(record.hyoujimei2),
  };
}

/**
 * MasterHyoujiRow をヘッダーなし CSV 出力用のセル配列（全5列）へ変換する。
 */
export function toHyoujiCsvCells(row: MasterHyoujiRow): string[] {
  return [
    String(row.id),
    String(row.hyouji_kubun),
    String(row.hyouji_code),
    row.hyoujimei1,
    row.hyoujimei2,
  ];
}
