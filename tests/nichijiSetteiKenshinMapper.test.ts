import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_NICHIJI_SETTEI_KENSHIN_CSV_FILENAME,
  createNichijiSetteiKenshinRow,
  toNichijiSetteiKenshinCsvCells,
} from '../src/main/export/nichijiSetteiKenshinMapper';

describe('nichijiSetteiKenshinMapper', () => {
  it('uses expected CSV filename and maps syouhizeiritu1 with fixed defaults', () => {
    expect(MASTER_NICHIJI_SETTEI_KENSHIN_CSV_FILENAME).toBe('master_nichiji_settei_kenshin.csv');

    const row = createNichijiSetteiKenshinRow(10, new Date(2026, 11, 10, 10, 5, 0));
    expect(row).toEqual({
      id: 1,
      hiduke: '2026/12/10',
      tantousya_code: 0,
      syouhizeiritu1: 10,
      syouhizeiritu2: 10,
      keikoku_jyougen: 2,
      keikoku_kagen: 0.7,
      turisen_jyunbikin: 0,
    });
    expect(toNichijiSetteiKenshinCsvCells(row)).toEqual([
      '1',
      '2026/12/10',
      '0',
      '10',
      '10',
      '2',
      '0.7',
      '0',
    ]);
  });

  it('normalizes null or missing syouhizeiritu1 to 0 while preserving custom rate like 8', () => {
    const customRow = createNichijiSetteiKenshinRow(8, new Date(2026, 0, 5, 8, 30, 0));
    expect(customRow.syouhizeiritu1).toBe(8);
    expect(customRow.syouhizeiritu2).toBe(10);
    expect(customRow.hiduke).toBe('2026/01/05');

    const nullRow = createNichijiSetteiKenshinRow(null, new Date(2026, 0, 5, 8, 30, 0));
    expect(nullRow.syouhizeiritu1).toBe(0);

    const undefinedRow = createNichijiSetteiKenshinRow(undefined, new Date(2026, 0, 5, 8, 30, 0));
    expect(undefinedRow.syouhizeiritu1).toBe(0);
  });

  it('writes headerless UTF-8 BOM CRLF master_nichiji_settei_kenshin.csv with 1 row', async () => {
    const row = createNichijiSetteiKenshinRow(8, new Date(2026, 11, 10, 9, 0, 0));
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-nichiji-kenshin-'));
    try {
      const outputPath = path.join(tempDir, MASTER_NICHIJI_SETTEI_KENSHIN_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, [toNichijiSetteiKenshinCsvCells(row)]);

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content).toBe('1,2026/12/10,0,8,10,2,0.7,0\r\n');
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
