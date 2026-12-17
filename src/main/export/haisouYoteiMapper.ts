import type { MasterHaisouYoteiRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export const MASTER_HAISOU_YOTEI_CSV_FILENAME = 'master_haisou_yotei.csv';

export interface SqlServerHaisouYoteiRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  haisou_jyunro: string | null | undefined;
}

/**
 * SQL Server [dbo].[TA-顧客マスタ02(基本)] × [TA-顧客マスタ01(固有)] のレコードを
 * Android SQLite3 master_haisou_yotei 用の行データ（全6列）へ変換する。
 */
export function mapSqlRecordToHaisouYotei(
  record: SqlServerHaisouYoteiRecord,
  index = 0,
): MasterHaisouYoteiRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    haisou_jyunro: normalizeText(record.haisou_jyunro),
  };
}

/**
 * MasterHaisouYoteiRow を CSV 1行分のセル配列（全6列）へ変換する。
 */
export function toHaisouYoteiCsvCells(row: MasterHaisouYoteiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    row.haisou_jyunro,
  ];
}
