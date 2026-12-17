import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_NICHIJI_SETTEI_CSV_FILENAME,
  createNichijiSetteiRow,
  formatLocalYyyyMmDd,
  toNichijiSetteiCsvCells,
} from '../src/main/export/nichijiSetteiMapper';

describe('nichijiSetteiMapper', () => {
  it('formats local date as yyyy/mm/dd with zero-padded month and day', () => {
    expect(MASTER_NICHIJI_SETTEI_CSV_FILENAME).toBe('master_nichiji_settei.csv');
    expect(formatLocalYyyyMmDd(new Date(2026, 0, 5, 0, 15, 0))).toBe('2026/01/05');
    expect(formatLocalYyyyMmDd(new Date(2026, 11, 7, 23, 59, 59))).toBe('2026/12/07');
  });

  it('creates a fixed single record with id=1, execution date, and tantousya_code=0', () => {
    const row = createNichijiSetteiRow(new Date(2026, 11, 7, 11, 43, 0));
    expect(row).toEqual({
      id: 1,
      hiduke: '2026/12/07',
      tantousya_code: 0,
    });
    expect(toNichijiSetteiCsvCells(row)).toEqual(['1', '2026/12/07', '0']);
  });

  it('writes headerless UTF-8 BOM CRLF master_nichiji_settei.csv with 1 fixed row', async () => {
    const row = createNichijiSetteiRow(new Date(2026, 11, 7, 9, 0, 0));
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-nichiji-'));
    try {
      const outputPath = path.join(tempDir, MASTER_NICHIJI_SETTEI_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, [toNichijiSetteiCsvCells(row)]);

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content).toBe('1,2026/12/07,0\r\n');
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
