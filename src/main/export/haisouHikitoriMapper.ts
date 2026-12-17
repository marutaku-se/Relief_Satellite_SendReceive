import type { HaisouHikitoriRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export const HAISOU_HIKITORI_CSV_FILENAME = 'haisou_hikitori.csv';

export interface SqlServerHaisouHikitoriRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  meisai_no: number | null | undefined;
  youki_bangou: string | null | undefined;
  hikitori_flg: number | null | undefined;
}

/**
 * SQL Server [dbo].[TC-容器設置ファイル] のレコードを
 * Android SQLite3 haisou_hikitori 用の行データ（全8列）へ変換する。
 */
export function mapSqlRecordToHaisouHikitori(
  record: SqlServerHaisouHikitoriRecord,
  index = 0,
): HaisouHikitoriRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    meisai_no: normalizeIntOrZero(record.meisai_no),
    youki_bangou: normalizeText(record.youki_bangou),
    hikitori_flg: normalizeIntOrZero(record.hikitori_flg),
  };
}

/**
 * HaisouHikitoriRow を CSV 1行分のセル配列（全8列）へ変換する。
 */
export function toHaisouHikitoriCsvCells(row: HaisouHikitoriRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisai_no),
    row.youki_bangou,
    String(row.hikitori_flg),
  ];
}
