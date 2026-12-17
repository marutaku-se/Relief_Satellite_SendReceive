import type { MasterKubunRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export interface SqlServerKubunRecord {
  kubun1: number | null | undefined;
  kubun2: number | null | undefined;
  kubun_code: number | null | undefined;
  kubunmei1: string | null | undefined;
  kubunmei2: string | null | undefined;
  kubunmei3: string | null | undefined;
  kubunmei4: string | null | undefined;
}

export const MASTER_KUBUN_CSV_FILENAME = 'master_kubun.csv';

/**
 * SQL Server [dbo].[TD-区分テーブル] のレコードを
 * Android SQLite3 master_kubun 用の行データ（全8列）へ変換する。
 * id は抽出順の1始まりの連番を付与する。
 */
export function mapSqlRecordToKubun(
  record: SqlServerKubunRecord,
  index = 0,
): MasterKubunRow {
  return {
    id: index + 1,
    kubun1: normalizeIntOrZero(record.kubun1),
    kubun2: normalizeIntOrZero(record.kubun2),
    kubun_code: normalizeIntOrZero(record.kubun_code),
    kubunmei1: normalizeText(record.kubunmei1),
    kubunmei2: normalizeText(record.kubunmei2),
    kubunmei3: normalizeText(record.kubunmei3),
    kubunmei4: normalizeText(record.kubunmei4),
  };
}

/**
 * MasterKubunRow をヘッダーなし CSV 出力用のセル配列（全8列）へ変換する。
 */
export function toKubunCsvCells(row: MasterKubunRow): string[] {
  return [
    String(row.id),
    String(row.kubun1),
    String(row.kubun2),
    String(row.kubun_code),
    row.kubunmei1,
    row.kubunmei2,
    row.kubunmei3,
    row.kubunmei4,
  ];
}
