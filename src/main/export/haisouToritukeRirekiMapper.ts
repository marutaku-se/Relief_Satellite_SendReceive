import type { DataHaisouToritukeRirekiRow } from '../../shared/types';

export const DATA_HAISOU_TORITUKE_RIREKI_CSV_FILENAME = 'data_haisou_torituke_rireki.csv';

/**
 * 配送取付履歴は端末側で記録する空テーブルのため、常に0行配列を返す。
 */
export function createEmptyHaisouToritukeRirekiRows(): DataHaisouToritukeRirekiRow[] {
  return [];
}

/**
 * DataHaisouToritukeRirekiRow を CSV 1行分のセル配列（全13列）へ変換する。
 */
export function toHaisouToritukeRirekiCsvCells(row: DataHaisouToritukeRirekiRow): string[] {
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
