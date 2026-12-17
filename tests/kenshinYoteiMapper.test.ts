import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_KENSHIN_YOTEI_CSV_FILENAME,
  mapSqlRecordToKenshinYotei,
  toKenshinYoteiCsvCells,
} from '../src/main/export/kenshinYoteiMapper';

describe('kenshinYoteiMapper', () => {
  it('uses expected CSV filename and maps 6 columns with 1-based sequential id', () => {
    expect(MASTER_KENSHIN_YOTEI_CSV_FILENAME).toBe('master_kenshin_yotei.csv');

    const row = mapSqlRecordToKenshinYotei(
      {
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 2001,
        eda_bangou: 0,
        kensin_jyunro: '0005',
      },
      0,
    );

    expect(row).toEqual({
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 2001,
      eda_bangou: 0,
      kensin_jyunro: '0005',
    });
    expect(toKenshinYoteiCsvCells(row)).toEqual(['1', '11', '101', '2001', '0', '0005']);
  });

  it('normalizes nullable fields and writes headerless UTF-8 BOM CRLF CSV', async () => {
    const row = mapSqlRecordToKenshinYotei(
      {
        kaisya_code: null,
        chiku_code: 2,
        kokyaku_code: 30,
        eda_bangou: null,
        kensin_jyunro: null,
      },
      2,
    );

    expect(row).toEqual({
      id: 3,
      kaisya_code: 0,
      chiku_code: 2,
      kokyaku_code: 30,
      eda_bangou: 0,
      kensin_jyunro: '',
    });

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-kenshin-yotei-'));
    try {
      const outputPath = path.join(tempDir, MASTER_KENSHIN_YOTEI_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, [toKenshinYoteiCsvCells(row)]);

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content).toBe('3,0,2,30,0,\r\n');
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
