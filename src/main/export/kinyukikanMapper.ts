import type { MasterKinyukikanRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export interface SqlServerKinyukikanRecord {
  ginkou_code: number | null | undefined;
  siten_code: number | null | undefined;
  ginkoumei: string | null | undefined;
  sitenmei: string | null | undefined;
}

export const MASTER_KINYUKIKAN_CSV_FILENAME = 'master_kinyukikan.csv';

/**
 * 銀行名(漢字) と 支店名(漢字) を半角スペース 1 文字で結合する。
 * 片方が空または NULL の場合は存在する側のみを返し、余分なスペースを付けない。
 */
export function formatKinyukikanName(
  ginkoumei: string | null | undefined,
  sitenmei: string | null | undefined,
): string {
  const bank = normalizeText(ginkoumei).trim();
  const branch = normalizeText(sitenmei).trim();
  return [bank, branch].filter((part) => part.length > 0).join(' ');
}

/**
 * SQL Server [dbo].[TA-金融機関マスタ] のレコードを
 * Android SQLite3 master_kinyukikan 用の行データ（全4列）へ変換する。
 * id は抽出順の1始まりの連番を付与する。
 */
export function mapSqlRecordToKinyukikan(
  record: SqlServerKinyukikanRecord,
  index = 0,
): MasterKinyukikanRow {
  return {
    id: index + 1,
    ginkou_code: normalizeIntOrZero(record.ginkou_code),
    siten_code: normalizeIntOrZero(record.siten_code),
    kinyukikanmei: formatKinyukikanName(record.ginkoumei, record.sitenmei),
  };
}

/**
 * MasterKinyukikanRow をヘッダーなし CSV 出力用のセル配列（全4列）へ変換する。
 */
export function toKinyukikanCsvCells(row: MasterKinyukikanRow): string[] {
  return [
    String(row.id),
    String(row.ginkou_code),
    String(row.siten_code),
    row.kinyukikanmei,
  ];
}
