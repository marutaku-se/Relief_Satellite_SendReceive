import { describe, expect, it } from 'vitest';
import {
  MASTER_KENSIN_URIAGE_MEISAI_CSV_FILENAME,
  mapSqlRecordToKensinUriageMeisai,
  toKensinUriageMeisaiCsvCells,
} from '../src/main/export/kenshinUriageMeisaiMapper';

describe('kenshinUriageMeisaiMapper', () => {
  it('maps 16 sales detail columns and handles null seikyukoushin_hiduke as empty string', () => {
    expect(MASTER_KENSIN_URIAGE_MEISAI_CSV_FILENAME).toBe('master_kensin_uriage_meisai.csv');

    const row = mapSqlRecordToKensinUriageMeisai(
      {
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 400,
        eda_bangou: 0,
        meisai_bangou: 1,
        hiduke: '2026/11/20',
        syouhin_code: '00001001',
        syouhin_mei: 'ガスコンロ修理',
        kingaku: 5000,
        syouhizei: 500,
        suryou: 1.5,
        syouhizeiritu: 10,
        keigenzeiritu: 0,
        nyukin_kingaku: 0,
        seikyukoushin_hiduke: null,
      },
      0,
    );

    const cells = toKensinUriageMeisaiCsvCells(row);
    expect(cells).toHaveLength(16);
    expect(cells).toEqual([
      '1',
      '11',
      '101',
      '400',
      '0',
      '1',
      '2026/11/20',
      '00001001',
      'ガスコンロ修理',
      '5000',
      '500',
      '1.5',
      '10',
      '0',
      '0',
      '',
    ]);
  });
});
