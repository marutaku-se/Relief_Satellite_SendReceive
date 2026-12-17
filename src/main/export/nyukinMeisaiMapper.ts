import type { DataNyukinMeisaiRow } from '../../shared/types';

export const DATA_NYUKIN_MEISAI_CSV_FILENAME = 'data_nyukin_meisai.csv';

/**
 * 今回入金明細ファイルは端末側で登録する空テーブルのため、常に0行配列を返す。
 */
export function createEmptyNyukinMeisaiRows(): DataNyukinMeisaiRow[] {
  return [];
}

/**
 * DataNyukinMeisaiRow を CSV 1行分のセル配列（全16列）へ変換する。
 */
export function toNyukinMeisaiCsvCells(row: DataNyukinMeisaiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisaibangou),
    String(row.denpyoubangou),
    row.nyukinhiduke,
    row.nyukinjikoku,
    String(row.nyukintantou),
    String(row.nyukinkingaku),
    String(row.nyukinsyubetu),
    String(row.azukarikingaku),
    String(row.tsurisen),
    row.ido,
    row.keido,
  ];
}
