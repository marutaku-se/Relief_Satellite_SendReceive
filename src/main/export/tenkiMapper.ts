import type { MasterTenkiRow } from '../../shared/types';

export const MASTER_TENKI_CSV_FILENAME = 'master_tenki.csv';

/**
 * VB.NET Create天候テーブル 準拠の固定 4 行 master_tenki レコードを生成する。
 */
export function createTenkiRows(): MasterTenkiRow[] {
  return [
    { id: 1, tenkicode: 1, hyoujimei: '晴れ' },
    { id: 2, tenkicode: 2, hyoujimei: '曇り' },
    { id: 3, tenkicode: 3, hyoujimei: '雨' },
    { id: 4, tenkicode: 4, hyoujimei: '雪' },
  ];
}

/**
 * MasterTenkiRow を CSV 1行分のセル配列（全3列）へ変換する。
 */
export function toTenkiCsvCells(row: MasterTenkiRow): string[] {
  return [String(row.id), String(row.tenkicode), row.hyoujimei];
}
