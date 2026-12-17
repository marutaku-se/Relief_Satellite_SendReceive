import { describe, expect, it } from 'vitest';
import {
  MASTER_KENSHIN_RYOUKINHYOU_CSV_FILENAME,
  mapSqlRecordToKenshinRyoukinhyou,
  toKenshinRyoukinhyouCsvCells,
} from '../src/main/export/kenshinRyoukinhyouMapper';

describe('kenshinRyoukinhyouMapper', () => {
  it('maps 23 columns with exact physical field handling including hanikeisan_flg and nebiki_tanak', () => {
    expect(MASTER_KENSHIN_RYOUKINHYOU_CSV_FILENAME).toBe('master_kenshin_ryoukinhyou.csv');

    const row = mapSqlRecordToKenshinRyoukinhyou(
      {
        kaisya_code: 1,
        shiten_code: 2,
        syouhin_code: '00000001',
        ryoukin_number: 10,
        meisai_number: 1,
        sikou_kaisibi: '2026/01/01',
        sikou_syuryou: '2026/12/31',
        kingaku_hasukubun: 1,
        kingaku_hasuichi: 0,
        syouhizei_hasukubun: 1,
        syouhizei_hasuiti: 0,
        hasu_housiki: 2,
        hanikeisan_flg: true,
        kihon_ryoukin: 1800,
        setubi_siyouryoukin: 250.5,
        nebiki_ryoukin: 0,
        nebiki_ritu: 0,
        siyouryou_hani_kaisi: 0,
        siyouryou_hani_syuryou: 10.5,
        tanka: 520.25,
        nebiki_tanak: 10,
        nebiki_ritu_tanka: 5,
      },
      0,
    );

    const cells = toKenshinRyoukinhyouCsvCells(row);
    expect(cells).toHaveLength(23);
    expect(cells).toEqual([
      '1',
      '1',
      '2',
      '00000001',
      '10',
      '1',
      '2026/01/01',
      '2026/12/31',
      '1',
      '0',
      '1',
      '0',
      '2',
      '1',
      '1800',
      '250.5',
      '0',
      '0',
      '0',
      '10.5',
      '520.25',
      '10',
      '5',
    ]);
  });
});
