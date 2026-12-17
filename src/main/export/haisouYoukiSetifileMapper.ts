import type { HaisouYoukiSetifileRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export const HAISOU_YOUKI_SETIFILE_CSV_FILENAME = 'haisou_youki_setifile.csv';

export interface SqlServerHaisouYoukiSetifileRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  meisaibangou: number | null | undefined;
  haisouhiduke: string | null | undefined;
  youkibangou: string | null | undefined;
  kigou: string | null | undefined;
  bangou: string | null | undefined;
}

/**
 * SQL Server [dbo].[TC-容器設置ファイル] のレコードを
 * Android SQLite3 haisou_youki_setifile 用の行データ（全10列）へ変換する。
 */
export function mapSqlRecordToHaisouYoukiSetifile(
  record: SqlServerHaisouYoukiSetifileRecord,
  index = 0,
): HaisouYoukiSetifileRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    meisaibangou: normalizeIntOrZero(record.meisaibangou),
    haisouhiduke: normalizeText(record.haisouhiduke),
    youkibangou: normalizeText(record.youkibangou),
    kigou: normalizeText(record.kigou),
    bangou: normalizeText(record.bangou),
  };
}

/**
 * HaisouYoukiSetifileRow を CSV 1行分のセル配列（全10列）へ変換する。
 */
export function toHaisouYoukiSetifileCsvCells(row: HaisouYoukiSetifileRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisaibangou),
    row.haisouhiduke,
    row.youkibangou,
    row.kigou,
    row.bangou,
  ];
}
