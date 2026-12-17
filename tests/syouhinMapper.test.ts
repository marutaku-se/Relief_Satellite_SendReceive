import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_SYOUHIN_CSV_FILENAME,
  mapSqlRecordToSyouhin,
  toSyouhinCsvCells,
} from '../src/main/export/syouhinMapper';

describe('syouhinMapper', () => {
  it('maps SQL Server TA-商品マスタ record to 9-column master_syouhin row preserving decimals', () => {
    const mapped = mapSqlRecordToSyouhin(
      {
        syouhin_code: '0001',
        syouhin_kanji: 'LPガス',
        syouhin_kana: 'LPｶﾞｽ',
        syouhizeikubun: 1,
        syouhizeiritu: 10.0,
        keigenzeiritukubun: 0,
        hikazei_tanka: 125.5,
        tani: 3,
      },
      0,
    );

    expect(MASTER_SYOUHIN_CSV_FILENAME).toBe('master_syouhin.csv');
    const cells = toSyouhinCsvCells(mapped);
    expect(cells).toHaveLength(9);
    expect(cells).toEqual(['1', '0001', 'LPガス', 'LPｶﾞｽ', '1', '10', '0', '125.5', '3']);
  });

  it('outputs "" for null text, "0" for null numbers, and writes UTF-8 BOM CRLF CSV', async () => {
    const row1 = mapSqlRecordToSyouhin(
      {
        syouhin_code: null,
        syouhin_kanji: '灯油,18L',
        syouhin_kana: undefined,
        syouhizeikubun: null,
        syouhizeiritu: undefined,
        keigenzeiritukubun: null,
        hikazei_tanka: null,
        tani: undefined,
      },
      0,
    );
    const row2 = mapSqlRecordToSyouhin(
      {
        syouhin_code: 'K002',
        syouhin_kanji: '軽油',
        syouhin_kana: 'ｹｲﾕ',
        syouhizeikubun: 2,
        syouhizeiritu: 8.5,
        keigenzeiritukubun: 1,
        hikazei_tanka: 32.1,
        tani: 1,
      },
      1,
    );

    expect(toSyouhinCsvCells(row1)).toEqual(['1', '', '灯油,18L', '', '0', '0', '0', '0', '0']);

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-syouhin-'));
    try {
      const outputPath = path.join(tempDir, MASTER_SYOUHIN_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, [toSyouhinCsvCells(row1), toSyouhinCsvCells(row2)]);

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content.endsWith('\r\n')).toBe(true);
      expect(content.slice(0, -2).split('\r\n')).toEqual([
        '1,,"灯油,18L",,0,0,0,0,0',
        '2,K002,軽油,ｹｲﾕ,2,8.5,1,32.1,1',
      ]);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
