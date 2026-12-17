import type { DataKensinRirekiRow } from '../../shared/types';

export const DATA_KENSIN_RIREKI_CSV_FILENAME = 'data_kensin_rireki.csv';

/**
 * ガス検針_検針履歴は仕様上空テーブルとして作成するため、常に0行配列を返す。
 */
export function createEmptyKensinRirekiRows(): DataKensinRirekiRow[] {
  return [];
}

/**
 * DataKensinRirekiRow を CSV 1行分のセル配列（18列）へ変換する。
 */
export function toKensinRirekiCsvCells(row: DataKensinRirekiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisai_bangou),
    row.hiduke,
    row.jikoku,
    String(row.sisin),
    String(row.siyouryou),
    String(row.kingaku),
    String(row.syouhizei),
    String(row.azukarikin),
    String(row.nyukin_nebiki),
    String(row.uriage_nebiki),
    String(row.oturi),
    String(row.nyukin_kingaku),
    String(row.insatsu_flg),
  ];
}
