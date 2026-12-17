import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  DATA_KENSIN_RIREKI_CSV_FILENAME,
  createEmptyKensinRirekiRows,
  toKensinRirekiCsvCells,
} from '../src/main/export/kenshinRirekiMapper';

describe('kenshinRirekiMapper', () => {
  it('writes BOM-only 0-row data_kensin_rireki.csv and formats 18 columns when present', async () => {
    expect(DATA_KENSIN_RIREKI_CSV_FILENAME).toBe('data_kensin_rireki.csv');

    const emptyRows = createEmptyKensinRirekiRows();
    expect(emptyRows).toEqual([]);

    const cells = toKensinRirekiCsvCells({
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1,
      eda_bangou: 0,
      meisai_bangou: 1,
      hiduke: '2026/12/01',
      jikoku: '10:00',
      sisin: 120,
      siyouryou: 10,
      kingaku: 5000,
      syouhizei: 500,
      azukarikin: 6000,
      nyukin_nebiki: 0,
      uriage_nebiki: 0,
      oturi: 500,
      nyukin_kingaku: 5500,
      insatsu_flg: 1,
    });
    expect(cells).toHaveLength(18);

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-kensin-rireki-'));
    try {
      const outputPath = path.join(tempDir, DATA_KENSIN_RIREKI_CSV_FILENAME);
      const { byteSize } = await writeUtf8BomCsvFile(
        outputPath,
        emptyRows.map(toKensinRirekiCsvCells),
      );
      const raw = await fs.readFile(outputPath);

      expect(byteSize).toBe(3);
      expect(raw).toEqual(Buffer.from([0xef, 0xbb, 0xbf]));
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
