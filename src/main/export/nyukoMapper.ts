import type { DataNyukoRow } from '../../shared/types';

export const DATA_NYUKO_CSV_FILENAME = 'data_nyuko.csv';

/**
 * 入庫データは端末側で登録する空テーブル（Create灯油入庫データ準拠）のため、常に0行配列を返す。
 */
export function createEmptyNyukoRows(): DataNyukoRow[] {
  return [];
}

/**
 * DataNyukoRow を CSV 1行分のセル配列（全8列）へ変換する。
 */
export function toNyukoCsvCells(row: DataNyukoRow): string[] {
  return [
    String(row.id),
    String(row.rolinanba),
    row.syouhincode,
    row.hiduke,
    String(row.meisai),
    String(row.ukeireno),
    row.ukeiresaki,
    String(row.ukeiresu),
  ];
}
