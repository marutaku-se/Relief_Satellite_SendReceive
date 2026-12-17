import type { MasterNichijiSetteiRow } from '../../shared/types';

export const MASTER_NICHIJI_SETTEI_CSV_FILENAME = 'master_nichiji_settei.csv';

/**
 * 指定された Date（既定は実行時の現在時刻）からローカル日付の YYYY/MM/DD 文字列を返す。
 */
export function formatLocalYyyyMmDd(date: Date = new Date()): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}/${month}/${day}`;
}

/**
 * 固定 1 行の master_nichiji_settei レコードを生成する。
 * id は 1、hiduke は実行日（yyyy/mm/dd）、tantousya_code は 0（数値）を設定する。
 */
export function createNichijiSetteiRow(date: Date = new Date()): MasterNichijiSetteiRow {
  return {
    id: 1,
    hiduke: formatLocalYyyyMmDd(date),
    tantousya_code: 0,
  };
}

/**
 * MasterNichijiSetteiRow をヘッダーなし CSV 出力用のセル配列（全3列）へ変換する。
 */
export function toNichijiSetteiCsvCells(row: MasterNichijiSetteiRow): string[] {
  return [String(row.id), row.hiduke, String(row.tantousya_code)];
}
