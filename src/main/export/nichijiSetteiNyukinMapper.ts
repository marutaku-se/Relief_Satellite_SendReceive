import type { MasterNichijiSetteiNyukinRow } from '../../shared/types';
import { formatLocalYyyyMmDd } from './nichijiSetteiMapper';

export const MASTER_NICHIJI_SETTEI_NYUKIN_CSV_FILENAME = 'master_nichiji_settei_nyukin.csv';

/**
 * 固定 1 行の master_nichiji_settei_nyukin レコード（全3列）を生成する。
 */
export function createNichijiSetteiNyukinRow(
  date: Date = new Date(),
): MasterNichijiSetteiNyukinRow {
  return {
    id: 1,
    hiduke: formatLocalYyyyMmDd(date),
    tantousya_code: 0,
  };
}

/**
 * MasterNichijiSetteiNyukinRow を CSV 1行分のセル配列（全3列）へ変換する。
 */
export function toNichijiSetteiNyukinCsvCells(row: MasterNichijiSetteiNyukinRow): string[] {
  return [String(row.id), row.hiduke, String(row.tantousya_code)];
}
