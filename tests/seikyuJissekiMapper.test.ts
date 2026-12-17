import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_SEIKYU_JISSEKI_CSV_FILENAME,
  mapSqlRecordToSeikyuJisseki,
  toSeikyuJissekiCsvCells,
} from '../src/main/export/seikyuJissekiMapper';

describe('seikyuJissekiMapper', () => {
  it('maps SQL Server TC-顧客実績ファイル2(請求) record to 12-column master_seikyu_jisseki row', () => {
    const mapped = mapSqlRecordToSeikyuJisseki(
      {
        kaisya_code: 1,
        chiku_code: 2,
        kokyaku_code: 1005,
        eda_bangou: 0,
        seikyu_hiduke: '2026/11/30',
        zenkai_seikyu_kingaku: 5000,
        konkai_nyukin_kingaku: 5000,
        konkai_cyousei_kingaku: -100,
        konkai_uriage_kingaku: 8000,
        konkai_syouhizei: 800,
        konkai_keiyuzei: 320,
      },
      0,
    );

    expect(MASTER_SEIKYU_JISSEKI_CSV_FILENAME).toBe('master_seikyu_jisseki.csv');
    const cells = toSeikyuJissekiCsvCells(mapped);
    expect(cells).toHaveLength(12);
    expect(cells).toEqual([
      '1', // 1. id
      '1', // 2. kaisya_code
      '2', // 3. chiku_code
      '1005', // 4. kokyaku_code
      '0', // 5. eda_bangou
      '2026/11/30', // 6. seikyu_hiduke
      '5000', // 7. zenkai_seikyu_kingaku
      '5000', // 8. konkai_nyukin_kingaku
      '-100', // 9. konkai_cyousei_kingaku
      '8000', // 10. konkai_uriage_kingaku
      '800', // 11. konkai_syouhizei
      '320', // 12. konkai_keiyuzei
    ]);
  });

  it('outputs "" for null date and "0" for null numeric fields, and writes UTF-8 BOM CRLF CSV', async () => {
    const row1 = mapSqlRecordToSeikyuJisseki(
      {
        kaisya_code: null,
        chiku_code: undefined,
        kokyaku_code: 10,
        eda_bangou: null,
        seikyu_hiduke: null,
        zenkai_seikyu_kingaku: null,
        konkai_nyukin_kingaku: undefined,
        konkai_cyousei_kingaku: null,
        konkai_uriage_kingaku: null,
        konkai_syouhizei: undefined,
        konkai_keiyuzei: null,
      },
      0,
    );
    const row2 = mapSqlRecordToSeikyuJisseki(
      {
        kaisya_code: 1,
        chiku_code: 1,
        kokyaku_code: 20,
        eda_bangou: 0,
        seikyu_hiduke: '2026/12/08',
        zenkai_seikyu_kingaku: 3000,
        konkai_nyukin_kingaku: 3000,
        konkai_cyousei_kingaku: 0,
        konkai_uriage_kingaku: 4500,
        konkai_syouhizei: 450,
        konkai_keiyuzei: 0,
      },
      1,
    );

    expect(toSeikyuJissekiCsvCells(row1)).toEqual([
      '1',
      '0',
      '0',
      '10',
      '0',
      '',
      '0',
      '0',
      '0',
      '0',
      '0',
      '0',
    ]);

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-seikyu-'));
    try {
      const outputPath = path.join(tempDir, MASTER_SEIKYU_JISSEKI_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, [
        toSeikyuJissekiCsvCells(row1),
        toSeikyuJissekiCsvCells(row2),
      ]);

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content.endsWith('\r\n')).toBe(true);
      expect(content.slice(0, -2).split('\r\n')).toEqual([
        '1,0,0,10,0,,0,0,0,0,0,0',
        '2,1,1,20,0,2026/12/08,3000,3000,0,4500,450,0',
      ]);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
