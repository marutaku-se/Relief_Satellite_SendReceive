import type { DataNyukinRirekiRow } from '../../shared/types';

export const DATA_NYUKIN_RIREKI_CSV_FILENAME = 'data_nyukin_rireki.csv';

/**
 * 入金履歴は端末側で記録する空テーブルのため、常に0行配列を返す。
 */
export function createEmptyNyukinRirekiRows(): DataNyukinRirekiRow[] {
  return [];
}

/**
 * DataNyukinRirekiRow を CSV 1行分のセル配列（全15列）へ変換する。
 */
export function toNyukinRirekiCsvCells(row: DataNyukinRirekiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    row.nyukinhiduke,
    row.nyukinjikoku,
    String(row.nyukintantou),
    String(row.nyukinkingaku),
    String(row.nyukinsyubetu),
    String(row.azukarikin),
    String(row.tsurisen),
    row.ido,
    row.keido,
    String(row.insatsu_flg),
  ];
}
