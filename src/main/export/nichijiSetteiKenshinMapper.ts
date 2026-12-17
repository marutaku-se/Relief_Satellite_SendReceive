import type { MasterNichijiSetteiKenshinRow } from '../../shared/types';
import { formatLocalYyyyMmDd } from './nichijiSetteiMapper';
import { normalizeNumberOrZero } from './valueNormalizer';

export const MASTER_NICHIJI_SETTEI_KENSHIN_CSV_FILENAME = 'master_nichiji_settei_kenshin.csv';

const NICHIJI_SETTEI_KENSHIN_DEFAULTS = {
  tantousya_code: 0,
  syouhizeiritu2: 10,
  keikoku_jyougen: 2,
  keikoku_kagen: 0.7,
  turisen_jyunbikin: 0,
} as const;

/**
 * 日次設定_検針（master_nichiji_settei_kenshin）の固定1行レコードを生成する。
 * 消費税率1には [TJ-条件マスタ01(固有)]（条件コード = 0）の消費税率2を設定する。
 */
export function createNichijiSetteiKenshinRow(
  syouhizeiritu1: number | null | undefined,
  date: Date = new Date(),
): MasterNichijiSetteiKenshinRow {
  return {
    id: 1,
    hiduke: formatLocalYyyyMmDd(date),
    tantousya_code: NICHIJI_SETTEI_KENSHIN_DEFAULTS.tantousya_code,
    syouhizeiritu1: normalizeNumberOrZero(syouhizeiritu1),
    syouhizeiritu2: NICHIJI_SETTEI_KENSHIN_DEFAULTS.syouhizeiritu2,
    keikoku_jyougen: NICHIJI_SETTEI_KENSHIN_DEFAULTS.keikoku_jyougen,
    keikoku_kagen: NICHIJI_SETTEI_KENSHIN_DEFAULTS.keikoku_kagen,
    turisen_jyunbikin: NICHIJI_SETTEI_KENSHIN_DEFAULTS.turisen_jyunbikin,
  };
}

export function toNichijiSetteiKenshinCsvCells(row: MasterNichijiSetteiKenshinRow): string[] {
  return [
    String(row.id),
    row.hiduke,
    String(row.tantousya_code),
    String(row.syouhizeiritu1),
    String(row.syouhizeiritu2),
    String(row.keikoku_jyougen),
    String(row.keikoku_kagen),
    String(row.turisen_jyunbikin),
  ];
}
