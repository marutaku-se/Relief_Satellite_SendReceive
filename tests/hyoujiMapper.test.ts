import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_HYOUJI_CSV_FILENAME,
  mapSqlRecordToHyouji,
  toHyoujiCsvCells,
} from '../src/main/export/hyoujiMapper';

describe('hyoujiMapper', () => {
  it('maps SQL Server TD-表示テーブル record to 5-column master_hyouji row', () => {
    const mapped = mapSqlRecordToHyouji(
      {
        hyouji_kubun: 3,
        hyouji_code: 100,
        hyoujimei1: '表示名1',
        hyoujimei2: '表示名2',
      },
      0,
    );

    expect(MASTER_HYOUJI_CSV_FILENAME).toBe('master_hyouji.csv');
    const cells = toHyoujiCsvCells(mapped);
    expect(cells).toHaveLength(5);
    expect(cells).toEqual(['1', '3', '100', '表示名1', '表示名2']);
  });

  it('outputs "" for null strings, "0" for null numbers, and writes UTF-8 BOM CRLF CSV', async () => {
    const row1 = mapSqlRecordToHyouji(
      {
        hyouji_kubun: null,
        hyouji_code: undefined,
        hyoujimei1: null,
        hyoujimei2: 'ラベル,A',
      },
      0,
    );
    const row2 = mapSqlRecordToHyouji(
      {
        hyouji_kubun: 1,
        hyouji_code: 2,
        hyoujimei1: '項目X',
        hyoujimei2: null,
      },
      1,
    );

    expect(toHyoujiCsvCells(row1)).toEqual(['1', '0', '0', '', 'ラベル,A']);

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-hyouji-'));
    try {
      const outputPath = path.join(tempDir, MASTER_HYOUJI_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, [toHyoujiCsvCells(row1), toHyoujiCsvCells(row2)]);

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content.endsWith('\r\n')).toBe(true);
      expect(content.slice(0, -2).split('\r\n')).toEqual([
        '1,0,0,,"ラベル,A"',
        '2,1,2,項目X,',
      ]);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
