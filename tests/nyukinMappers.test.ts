import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildUtf8BomCsvBuffer, writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_NICHIJI_SETTEI_NYUKIN_CSV_FILENAME,
  createNichijiSetteiNyukinRow,
  toNichijiSetteiNyukinCsvCells,
} from '../src/main/export/nichijiSetteiNyukinMapper';
import {
  DATA_NYUKIN_MEISAI_CSV_FILENAME,
  createEmptyNyukinMeisaiRows,
  toNyukinMeisaiCsvCells,
} from '../src/main/export/nyukinMeisaiMapper';
import {
  DATA_NYUKIN_RIREKI_CSV_FILENAME,
  createEmptyNyukinRirekiRows,
  toNyukinRirekiCsvCells,
} from '../src/main/export/nyukinRirekiMapper';

describe('Nyukin mappers', () => {
  it('creates fixed 1-row master_nichiji_settei_nyukin with 3 columns', () => {
    expect(MASTER_NICHIJI_SETTEI_NYUKIN_CSV_FILENAME).toBe('master_nichiji_settei_nyukin.csv');
    const row = createNichijiSetteiNyukinRow(new Date(2026, 11, 17, 10, 15, 0));

    expect(row).toEqual({
      id: 1,
      hiduke: '2026/12/17',
      tantousya_code: 0,
    });
    expect(toNichijiSetteiNyukinCsvCells(row)).toEqual(['1', '2026/12/17', '0']);
  });

  it('creates BOM-only empty CSV files for data_nyukin_meisai (16 cols) and data_nyukin_rireki (15 cols)', async () => {
    expect(DATA_NYUKIN_MEISAI_CSV_FILENAME).toBe('data_nyukin_meisai.csv');
    expect(DATA_NYUKIN_RIREKI_CSV_FILENAME).toBe('data_nyukin_rireki.csv');

    expect(createEmptyNyukinMeisaiRows()).toEqual([]);
    expect(createEmptyNyukinRirekiRows()).toEqual([]);

    expect(
      toNyukinMeisaiCsvCells({
        id: 1,
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        meisaibangou: 1,
        denpyoubangou: 100,
        nyukinhiduke: '2026/12/17',
        nyukinjikoku: '10:15',
        nyukintantou: 1,
        nyukinkingaku: 5000,
        nyukinsyubetu: 1,
        azukarikingaku: 10000,
        tsurisen: 5000,
        ido: '',
        keido: '',
      }),
    ).toHaveLength(16);

    expect(
      toNyukinRirekiCsvCells({
        id: 1,
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        nyukinhiduke: '2026/12/17',
        nyukinjikoku: '10:15',
        nyukintantou: 1,
        nyukinkingaku: 5000,
        nyukinsyubetu: 1,
        azukarikin: 10000,
        tsurisen: 5000,
        ido: '',
        keido: '',
        insatsu_flg: 0,
      }),
    ).toHaveLength(15);

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-nyukin-empty-'));
    try {
      for (const fileName of [DATA_NYUKIN_MEISAI_CSV_FILENAME, DATA_NYUKIN_RIREKI_CSV_FILENAME]) {
        const { byteSize } = await writeUtf8BomCsvFile(path.join(tempDir, fileName), []);
        expect(byteSize).toBe(3);
        const buf = await fs.readFile(path.join(tempDir, fileName));
        expect(buf.equals(buildUtf8BomCsvBuffer([]))).toBe(true);
      }
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
