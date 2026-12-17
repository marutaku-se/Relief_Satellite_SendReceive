import { describe, expect, it } from 'vitest';
import {
  DATA_KENSHIN_KONKAI_CSV_FILENAME,
  mapKenshinYoteiToKenshinKonkai,
  toKenshinKonkaiCsvCells,
} from '../src/main/export/kenshinKonkaiMapper';

describe('kenshinKonkaiMapper', () => {
  it('uses data_kenshin_konkai.csv and outputs 40 columns with fixed initial values and empty ido/keido', () => {
    expect(DATA_KENSHIN_KONKAI_CSV_FILENAME).toBe('data_kenshin_konkai.csv');

    const row = mapKenshinYoteiToKenshinKonkai(
      {
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 2001,
        eda_bangou: 0,
      },
      0,
    );

    expect(row.id).toBe(1);
    expect(row.tantousya).toBe(0);
    expect(row.kensin_hiduke).toBe('0000/00/00');
    expect(row.nyukin_hiduke).toBe('0000/00/00');
    expect(row.mater_lamp).toBe(0);
    expect(row.ido).toBe('');
    expect(row.keido).toBe('');
    expect(row.hoan_tenken1).toBe(0);
    expect(row.hoan_tenken20).toBe(0);

    const cells = toKenshinKonkaiCsvCells(row);
    expect(cells).toHaveLength(40);
    expect(cells.slice(0, 7)).toEqual(['1', '11', '101', '2001', '0', '0', '0000/00/00']);
    expect(cells.slice(7, 17)).toEqual([
      '0',
      '0',
      '0',
      '0',
      '0',
      '0',
      '0000/00/00',
      '0',
      '0',
      '0',
    ]);
    expect(cells.slice(17, 37)).toEqual(Array(20).fill('0'));
    expect(cells.slice(37)).toEqual(['0', '', '']);
  });
});
