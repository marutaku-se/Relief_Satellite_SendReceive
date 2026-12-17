import type { HaisouToritukeRow } from '../../shared/types';

export const HAISOU_TORITUKE_CSV_FILENAME = 'haisou_torituke.csv';

/**
 * 配送取付容器は端末側で登録する空テーブル（Create配送取付容器ファイル作成準拠）のため、常に0行配列を返す。
 */
export function createEmptyHaisouToritukeRows(): HaisouToritukeRow[] {
  return [];
}

/**
 * HaisouToritukeRow を CSV 1行分のセル配列（全8列）へ変換する。
 */
export function toHaisouToritukeCsvCells(row: HaisouToritukeRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisai_no),
    row.youki_bangou,
    String(row.torituke_flg),
  ];
}
