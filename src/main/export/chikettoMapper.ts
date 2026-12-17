import type { DataChikettoRow } from '../../shared/types';

export const DATA_CHIKETTO_CSV_FILENAME = 'data_chiketto.csv';

/**
 * チケットレイアウトは端末側で入力する空テーブルのため、常に0行配列を返す。
 */
export function createEmptyChikettoRows(): DataChikettoRow[] {
  return [];
}

/**
 * DataChikettoRow を CSV 1行分のセル配列（全11列）へ変換する。
 */
export function toChikettoCsvCells(row: DataChikettoRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisaibangou),
    row.chikettono,
    String(row.tantoucode),
    String(row.chikettokubun),
    String(row.uriagesumikubun),
    row.uriagehiduke,
  ];
}
