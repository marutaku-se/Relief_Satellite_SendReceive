import type { DataHaisouHikitoriRirekiRow } from '../../shared/types';

export const DATA_HAISOU_HIKITORI_RIREKI_CSV_FILENAME = 'data_haisou_hikitori_rireki.csv';

/**
 * 配送引取履歴は端末側で記録する空テーブルのため、常に0行配列を返す。
 */
export function createEmptyHaisouHikitoriRirekiRows(): DataHaisouHikitoriRirekiRow[] {
  return [];
}

/**
 * DataHaisouHikitoriRirekiRow を CSV 1行分のセル配列（全13列）へ変換する。
 */
export function toHaisouHikitoriRirekiCsvCells(row: DataHaisouHikitoriRirekiRow): string[] {
  return [
    String(row.id),
    String(row.haisou_rireki_id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisai_bangou),
    row.hiduke,
    row.jikoku,
    row.kigou,
    row.bangou,
    row.youki_bangou,
    String(row.insatsu_flg),
  ];
}
