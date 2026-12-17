import type { HaisouYoukiMasterRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeNumberOrZero, normalizeText } from './valueNormalizer';

export const HAISOU_YOUKI_MASTER_CSV_FILENAME = 'haisou_youki_master.csv';

export interface SqlServerHaisouYoukiMasterRecord {
  youkisyoyukaisya: number | null | undefined;
  youkibangou: string | null | undefined;
  barcode: string | null | undefined;
  kigou: string | null | undefined;
  bangou: string | null | undefined;
  youryou: number | null | undefined;
  seizounengetu: string | null | undefined;
  saishinKensaNengetu: string | null | undefined;
  jikaiKensaNengetu: string | null | undefined;
}

/**
 * SQL Server [dbo].[TA-容器マスタ] のレコードを
 * Android SQLite3 haisou_youki_master 用の行データ（全10列）へ変換する。
 */
export function mapSqlRecordToHaisouYoukiMaster(
  record: SqlServerHaisouYoukiMasterRecord,
  index = 0,
): HaisouYoukiMasterRow {
  return {
    id: index + 1,
    youkisyoyukaisya: normalizeIntOrZero(record.youkisyoyukaisya),
    youkibangou: normalizeText(record.youkibangou),
    barcode: normalizeText(record.barcode),
    kigou: normalizeText(record.kigou),
    bangou: normalizeText(record.bangou),
    youryou: normalizeNumberOrZero(record.youryou),
    seizounengetu: normalizeText(record.seizounengetu),
    saishinKensaNengetu: normalizeText(record.saishinKensaNengetu),
    jikaiKensaNengetu: normalizeText(record.jikaiKensaNengetu),
  };
}

/**
 * HaisouYoukiMasterRow を CSV 1行分のセル配列（全10列）へ変換する。
 */
export function toHaisouYoukiMasterCsvCells(row: HaisouYoukiMasterRow): string[] {
  return [
    String(row.id),
    String(row.youkisyoyukaisya),
    row.youkibangou,
    row.barcode,
    row.kigou,
    row.bangou,
    String(row.youryou),
    row.seizounengetu,
    row.saishinKensaNengetu,
    row.jikaiKensaNengetu,
  ];
}
