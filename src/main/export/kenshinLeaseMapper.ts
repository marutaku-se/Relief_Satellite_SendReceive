import type { MasterKenshinLeaseRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export const MASTER_KENSHIN_LEASE_CSV_FILENAME = 'master_kenshin_lease.csv';

export interface SqlServerKenshinLeaseRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  meisai_bangou: number | null | undefined;
  syouhinmei: string | null | undefined;
  kingaku: number | null | undefined;
  syouhizei: number | null | undefined;
}

/**
 * SQL Server [dbo].[TA-顧客マスタ07(リース)] + [TA-商品マスタ] のレコードを
 * Android SQLite3 master_kenshin_lease 用の行データ（全9列）へ変換する。
 */
export function mapSqlRecordToKenshinLease(
  record: SqlServerKenshinLeaseRecord,
  index = 0,
): MasterKenshinLeaseRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    meisai_bangou: normalizeIntOrZero(record.meisai_bangou),
    syouhinmei: normalizeText(record.syouhinmei),
    kingaku: normalizeIntOrZero(record.kingaku),
    syouhizei: normalizeIntOrZero(record.syouhizei),
  };
}

/**
 * MasterKenshinLeaseRow を CSV 1行分のセル配列（9列）へ変換する。
 */
export function toKenshinLeaseCsvCells(row: MasterKenshinLeaseRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisai_bangou),
    row.syouhinmei,
    String(row.kingaku),
    String(row.syouhizei),
  ];
}
