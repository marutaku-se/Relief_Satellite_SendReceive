import { describe, expect, it } from 'vitest';
import {
  MASTER_KENSHIN_KAKO_CSV_FILENAME,
  mapSqlRecordToKenshinKako,
  toKenshinKakoCsvCells,
} from '../src/main/export/kenshinKakoMapper';

describe('kenshinKakoMapper', () => {
  it('maps 9 columns preserving decimal reading and usage values', () => {
    expect(MASTER_KENSHIN_KAKO_CSV_FILENAME).toBe('master_kenshin_kako.csv');

    const row = mapSqlRecordToKenshinKako(
      {
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 300,
        eda_bangou: 0,
        hiduke: '2026/11/15',
        sisin: 123.4,
        siyouryou: 15.6,
        ichinichi_siyouryou: 0.52,
      },
      4,
    );

    expect(toKenshinKakoCsvCells(row)).toEqual([
      '5',
      '11',
      '101',
      '300',
      '0',
      '2026/11/15',
      '123.4',
      '15.6',
      '0.52',
    ]);
  });
});
