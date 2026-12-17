import type { MasterNichijiSetteiHaisouRow } from '../../shared/types';
import { formatLocalYyyyMmDd } from './nichijiSetteiMapper';

export const MASTER_NICHIJI_SETTEI_HAISOU_CSV_FILENAME = 'master_nichiji_settei_haisou.csv';

/**
 * VB.NET Create配送日次設定ファイル 準拠の固定 1 行 master_nichiji_settei_haisou レコード（全3列）を生成する。
 */
export function createNichijiSetteiHaisouRow(
  date: Date = new Date(),
): MasterNichijiSetteiHaisouRow {
  return {
    id: 1,
    hiduke: formatLocalYyyyMmDd(date),
    tantousya_code: 0,
  };
}

/**
 * MasterNichijiSetteiHaisouRow を CSV 1行分のセル配列（全3列）へ変換する。
 */
export function toNichijiSetteiHaisouCsvCells(row: MasterNichijiSetteiHaisouRow): string[] {
  return [String(row.id), row.hiduke, String(row.tantousya_code)];
}
