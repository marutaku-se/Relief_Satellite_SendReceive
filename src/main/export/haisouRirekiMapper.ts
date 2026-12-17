import type { DataHaisouRirekiRow } from '../../shared/types';

export const DATA_HAISOU_RIREKI_CSV_FILENAME = 'data_haisou_rireki.csv';

/**
 * 配送履歴は端末側で記録する空テーブルのため、常に0行配列を返す。
 */
export function createEmptyHaisouRirekiRows(): DataHaisouRirekiRow[] {
  return [];
}

/**
 * DataHaisouRirekiRow を CSV 1行分のセル配列（全11列）へ変換する。
 */
export function toHaisouRirekiCsvCells(row: DataHaisouRirekiRow): string[] {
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
    String(row.insatsu_flg),
  ];
}
