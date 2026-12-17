import type { MasterKenshinKakoRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeNumberOrZero, normalizeText } from './valueNormalizer';

export const MASTER_KENSHIN_KAKO_CSV_FILENAME = 'master_kenshin_kako.csv';

export interface SqlServerKenshinKakoRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  hiduke: string | null | undefined;
  sisin: number | null | undefined;
  siyouryou: number | null | undefined;
  ichinichi_siyouryou: number | null | undefined;
}

/**
 * SQL Server [dbo].[TB-検針ジャーナル2(月次)] のレコードを
 * Android SQLite3 master_kenshin_kako 用の行データ（全9列）へ変換する。
 */
export function mapSqlRecordToKenshinKako(
  record: SqlServerKenshinKakoRecord,
  index = 0,
): MasterKenshinKakoRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    hiduke: normalizeText(record.hiduke),
    sisin: normalizeNumberOrZero(record.sisin),
    siyouryou: normalizeNumberOrZero(record.siyouryou),
    ichinichi_siyouryou: normalizeNumberOrZero(record.ichinichi_siyouryou),
  };
}

/**
 * MasterKenshinKakoRow を CSV 1行分のセル配列（9列）へ変換する。
 */
export function toKenshinKakoCsvCells(row: MasterKenshinKakoRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    row.hiduke,
    String(row.sisin),
    String(row.siyouryou),
    String(row.ichinichi_siyouryou),
  ];
}
