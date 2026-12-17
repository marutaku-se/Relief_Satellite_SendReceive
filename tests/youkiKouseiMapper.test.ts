import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_YOUKI_KOUSEI_CSV_FILENAME,
  mapSqlRecordToYoukiKousei,
  toYoukiKouseiCsvCells,
} from '../src/main/export/youkiKouseiMapper';

describe('youkiKouseiMapper', () => {
  it('maps SQL Server TA-顧客マスタ03(容器設置構成) record to 13-column master_youki_kousei row', () => {
    const mapped = mapSqlRecordToYoukiKousei(
      {
        kaisya_code: 1,
        chiku_code: 2,
        kokyaku_code: 1005,
        eda_bangou: 0,
        meisai_bangou: 1,
        settiyouki_youryou: 50,
        settiyouki_honsu1: 2,
        setti_youryou1: 100,
        koukanyouki_honsu1: 1,
        koukan_youryou1: 50,
        koukanyouki_honsu2: 1,
        koukan_youryou2: 50,
      },
      0,
    );

    expect(MASTER_YOUKI_KOUSEI_CSV_FILENAME).toBe('master_youki_kousei.csv');
    const cells = toYoukiKouseiCsvCells(mapped);
    expect(cells).toHaveLength(13);
    expect(cells).toEqual([
      '1', // 1. id
      '1', // 2. kaisya_code
      '2', // 3. chiku_code
      '1005', // 4. kokyaku_code
      '0', // 5. eda_bangou
      '1', // 6. meisai_bangou
      '50', // 7. settiyouki_youryou
      '2', // 8. settiyouki_honsu1
      '100', // 9. setti_youryou1
      '1', // 10. koukanyouki_honsu1
      '50', // 11. koukan_youryou1
      '1', // 12. koukanyouki_honsu2
      '50', // 13. koukan_youryou2
    ]);
  });

  it('outputs "0" for null numeric fields and preserves decimal capacity on real column', async () => {
    const row1 = mapSqlRecordToYoukiKousei(
      {
        kaisya_code: null,
        chiku_code: undefined,
        kokyaku_code: 10,
        eda_bangou: null,
        meisai_bangou: null,
        settiyouki_youryou: null,
        settiyouki_honsu1: undefined,
        setti_youryou1: null,
        koukanyouki_honsu1: null,
        koukan_youryou1: undefined,
        koukanyouki_honsu2: null,
        koukan_youryou2: null,
      },
      0,
    );
    const row2 = mapSqlRecordToYoukiKousei(
      {
        kaisya_code: 1,
        chiku_code: 2,
        kokyaku_code: 20,
        eda_bangou: 0,
        meisai_bangou: 2,
        settiyouki_youryou: 25.5,
        settiyouki_honsu1: 2,
        setti_youryou1: 51,
        koukanyouki_honsu1: 1,
        koukan_youryou1: 25,
        koukanyouki_honsu2: 0,
        koukan_youryou2: 0,
      },
      1,
    );

    expect(toYoukiKouseiCsvCells(row1)).toEqual([
      '1',
      '0',
      '0',
      '10',
      '0',
      '0',
      '0',
      '0',
      '0',
      '0',
      '0',
      '0',
      '0',
    ]);
    expect(toYoukiKouseiCsvCells(row2)).toEqual([
      '2',
      '1',
      '2',
      '20',
      '0',
      '2',
      '25.5',
      '2',
      '51',
      '1',
      '25',
      '0',
      '0',
    ]);

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-youki-'));
    try {
      const outputPath = path.join(tempDir, MASTER_YOUKI_KOUSEI_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, [
        toYoukiKouseiCsvCells(row1),
        toYoukiKouseiCsvCells(row2),
      ]);

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content.endsWith('\r\n')).toBe(true);
      expect(content.slice(0, -2).split('\r\n')).toEqual([
        '1,0,0,10,0,0,0,0,0,0,0,0,0',
        '2,1,2,20,0,2,25.5,2,51,1,25,0,0',
      ]);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
