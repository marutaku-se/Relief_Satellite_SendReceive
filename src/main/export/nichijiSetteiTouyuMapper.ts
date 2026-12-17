import type { MasterNichijiSetteiTouyuRow } from '../../shared/types';
import { formatLocalYyyyMmDd } from './nichijiSetteiMapper';

export const MASTER_NICHIJI_SETTEI_TOUYU_CSV_FILENAME = 'master_nichiji_settei_touyu.csv';

/**
 * VB.NET Create日次灯油テーブル 準拠の固定 1 行 master_nichiji_settei_touyu レコード（全37列）を生成する。
 */
export function createNichijiSetteiTouyuRow(
  date: Date = new Date(),
): MasterNichijiSetteiTouyuRow {
  return {
    id: 1,
    hiduke: formatLocalYyyyMmDd(date),
    jikoku: '00:00',
    souko_code: 0,
    tantousya_code: 0,
    tenkou: 0,
    yusou1syouhincode: '00000000',
    yusou2syouhincode: '00000000',
    zenjituzaiko1: 0,
    zenjituzaiko2: 0,
    ukeiregoukeikensu: 0,
    ukeiregoukeisuryou: 0,
    hanbaigoukeikensu: 0,
    hanbaigoukeisuryou: 0,
    rorigejizaiko1: 0,
    rorigejizaiko2: 0,
    zenjiturorimeta: 0,
    toujiturorimeta: 0,
    zenjitusoukoumeta: 0,
    honjitusoukometa: 0,
    turisenjyunbikin: 0,
    genkinuriagekingaku: 0,
    henkin: 0,
    nyukin: 0,
    syouhinken: 0,
    tanmatuno: 0,
    rorino: 0,
    tikettoa: 0,
    tikettoahenkyakukaisi: '0',
    tikettoahenkinrato: 0,
    tikettob: 0,
    tikettobhenkyakukaisi: '0',
    tikettobhenkinrato: 0,
    tankakirikaesuryo: 0,
    genkinsuryotanka1: 0,
    genkinsuryotanka2: 0,
    genkinaridaka: 0,
  };
}

/**
 * MasterNichijiSetteiTouyuRow を CSV 1行分のセル配列（全37列）へ変換する。
 */
export function toNichijiSetteiTouyuCsvCells(row: MasterNichijiSetteiTouyuRow): string[] {
  return [
    String(row.id),
    row.hiduke,
    row.jikoku,
    String(row.souko_code),
    String(row.tantousya_code),
    String(row.tenkou),
    row.yusou1syouhincode,
    row.yusou2syouhincode,
    String(row.zenjituzaiko1),
    String(row.zenjituzaiko2),
    String(row.ukeiregoukeikensu),
    String(row.ukeiregoukeisuryou),
    String(row.hanbaigoukeikensu),
    String(row.hanbaigoukeisuryou),
    String(row.rorigejizaiko1),
    String(row.rorigejizaiko2),
    String(row.zenjiturorimeta),
    String(row.toujiturorimeta),
    String(row.zenjitusoukoumeta),
    String(row.honjitusoukometa),
    String(row.turisenjyunbikin),
    String(row.genkinuriagekingaku),
    String(row.henkin),
    String(row.nyukin),
    String(row.syouhinken),
    String(row.tanmatuno),
    String(row.rorino),
    String(row.tikettoa),
    row.tikettoahenkyakukaisi,
    String(row.tikettoahenkinrato),
    String(row.tikettob),
    row.tikettobhenkyakukaisi,
    String(row.tikettobhenkinrato),
    String(row.tankakirikaesuryo),
    String(row.genkinsuryotanka1),
    String(row.genkinsuryotanka2),
    String(row.genkinaridaka),
  ];
}
