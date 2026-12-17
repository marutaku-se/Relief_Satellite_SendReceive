import { describe, expect, it } from 'vitest';
import {
  MASTER_KENSHIN_LEASE_CSV_FILENAME,
  mapSqlRecordToKenshinLease,
  toKenshinLeaseCsvCells,
} from '../src/main/export/kenshinLeaseMapper';

describe('kenshinLeaseMapper', () => {
  it('maps 9 lease columns and normalizes null values', () => {
    expect(MASTER_KENSHIN_LEASE_CSV_FILENAME).toBe('master_kenshin_lease.csv');

    const row = mapSqlRecordToKenshinLease(
      {
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 50,
        eda_bangou: 0,
        meisai_bangou: 1,
        syouhinmei: 'ガス警報器リース',
        kingaku: 300,
        syouhizei: 30,
      },
      0,
    );

    expect(toKenshinLeaseCsvCells(row)).toEqual([
      '1',
      '11',
      '101',
      '50',
      '0',
      '1',
      'ガス警報器リース',
      '300',
      '30',
    ]);

    const nullRow = mapSqlRecordToKenshinLease(
      {
        kaisya_code: null,
        chiku_code: null,
        kokyaku_code: null,
        eda_bangou: null,
        meisai_bangou: null,
        syouhinmei: null,
        kingaku: null,
        syouhizei: null,
      },
      1,
    );
    expect(toKenshinLeaseCsvCells(nullRow)).toEqual(['2', '0', '0', '0', '0', '0', '', '0', '0']);
  });
});
