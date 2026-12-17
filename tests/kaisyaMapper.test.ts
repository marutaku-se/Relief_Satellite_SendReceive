import { describe, expect, it } from 'vitest';
import {
  mapSqlRecordToMasterKaisya,
  toMasterKaisyaCsvCells,
} from '../src/main/export/kaisyaMapper';

describe('kaisyaMapper', () => {
  it('maps SQL Server TA-会社マスタ records to 8-column master_kaisya rows with sequential id', () => {
    const row1 = mapSqlRecordToMasterKaisya(
      {
        kaisya_code: 10,
        kaisyamei: 'リリーフガス株式会社',
        jyusyo1: '東京都千代田区1-2-3',
        jyusyo2: 'ビル5F',
        denwabangou: '03-1234-5678',
        ryoukinhyou_siyoukaisya: 1,
      },
      0,
    );

    const row2 = mapSqlRecordToMasterKaisya(
      {
        kaisya_code: 20,
        kaisyamei: '第二会社',
        jyusyo1: '大阪府大阪市1-1',
        jyusyo2: '',
        denwabangou: '06-0000-0000',
        ryoukinhyou_siyoukaisya: 0,
      },
      1,
    );

    expect(row1).toEqual({
      id: 1,
      kaisya_code: 10,
      kaisyamei: 'リリーフガス株式会社',
      jyusyo1: '東京都千代田区1-2-3',
      jyusyo2: 'ビル5F',
      denwabangou: '03-1234-5678',
      tourokubangou: '',
      ryoukinhyou_siyoukaisya: 1,
    });

    expect(toMasterKaisyaCsvCells(row1)).toEqual([
      '1',
      '10',
      'リリーフガス株式会社',
      '東京都千代田区1-2-3',
      'ビル5F',
      '03-1234-5678',
      '',
      '1',
    ]);

    expect(toMasterKaisyaCsvCells(row2)[0]).toBe('2');
  });

  it('normalizes null and undefined values to empty strings or null', () => {
    const mapped = mapSqlRecordToMasterKaisya({
      kaisya_code: null,
      kaisyamei: undefined,
      jyusyo1: null,
      jyusyo2: null,
      denwabangou: null,
      ryoukinhyou_siyoukaisya: undefined,
    });

    expect(toMasterKaisyaCsvCells(mapped)).toEqual(['1', '', '', '', '', '', '', '']);
  });
});
