import type { MasterKenshinYoteiRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export const MASTER_KENSHIN_YOTEI_CSV_FILENAME = 'master_kenshin_yotei.csv';

export interface SqlServerKenshinYoteiRecord {
  kaisya_code: number | null;
  chiku_code: number | null;
  kokyaku_code: number | null;
  eda_bangou: number | null;
  kensin_jyunro: string | null;
}

export function mapSqlRecordToKenshinYotei(
  record: SqlServerKenshinYoteiRecord,
  index: number,
): MasterKenshinYoteiRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    kensin_jyunro: normalizeText(record.kensin_jyunro),
  };
}

export function toKenshinYoteiCsvCells(row: MasterKenshinYoteiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    row.kensin_jyunro,
  ];
}
