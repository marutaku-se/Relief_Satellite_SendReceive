import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  DATA_CHIKETTO_CSV_FILENAME,
  createEmptyChikettoRows,
  toChikettoCsvCells,
} from '../src/main/export/chikettoMapper';
import { buildUtf8BomCsvBuffer, writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_NICHIJI_SETTEI_TOUYU_CSV_FILENAME,
  createNichijiSetteiTouyuRow,
  toNichijiSetteiTouyuCsvCells,
} from '../src/main/export/nichijiSetteiTouyuMapper';
import {
  DATA_NYUKO_CSV_FILENAME,
  createEmptyNyukoRows,
  toNyukoCsvCells,
} from '../src/main/export/nyukoMapper';
import {
  MASTER_NYUKOSAKI_CSV_FILENAME,
  mapSqlRecordToNyukosaki,
  toNyukosakiCsvCells,
} from '../src/main/export/nyukosakiMapper';
import {
  MASTER_SYOUHIN_KOKYAKU_CSV_FILENAME,
  mapSqlRecordToSyouhinKokyaku,
  toSyouhinKokyakuCsvCells,
} from '../src/main/export/syouhinKokyakuMapper';
import {
  MASTER_TENKI_CSV_FILENAME,
  createTenkiRows,
  toTenkiCsvCells,
} from '../src/main/export/tenkiMapper';
import {
  DATA_TOUYU_URIAGE_CSV_FILENAME,
  createEmptyTouyuUriageRows,
  toTouyuUriageCsvCells,
} from '../src/main/export/touyuUriageMapper';

describe('Touyu mappers', () => {
  it('creates fixed 1-row master_nichiji_settei_touyu with 37 columns matching VB.NET defaults', () => {
    expect(MASTER_NICHIJI_SETTEI_TOUYU_CSV_FILENAME).toBe('master_nichiji_settei_touyu.csv');
    const row = createNichijiSetteiTouyuRow(new Date(2026, 11, 15, 9, 30, 0));

    expect(row.id).toBe(1);
    expect(row.hiduke).toBe('2026/12/15');
    expect(row.jikoku).toBe('00:00');
    expect(row.souko_code).toBe(0);
    expect(row.tantousya_code).toBe(0);
    expect(row.tenkou).toBe(0);
    expect(row.yusou1syouhincode).toBe('00000000');
    expect(row.yusou2syouhincode).toBe('00000000');
    expect(row.tikettoahenkyakukaisi).toBe('0');
    expect(row.tikettobhenkyakukaisi).toBe('0');
    expect(row.genkinaridaka).toBe(0);

    const cells = toNichijiSetteiTouyuCsvCells(row);
    expect(cells).toHaveLength(37);
    expect(cells[0]).toBe('1');
    expect(cells[1]).toBe('2026/12/15');
    expect(cells[2]).toBe('00:00');
    expect(cells[6]).toBe('00000000');
    expect(cells[7]).toBe('00000000');
    expect(cells[36]).toBe('0');
  });

  it('creates BOM-only empty CSV files for chiketto (11 cols), touyu_uriage (35 cols), and nyuko (8 cols)', async () => {
    expect(DATA_CHIKETTO_CSV_FILENAME).toBe('data_chiketto.csv');
    expect(DATA_TOUYU_URIAGE_CSV_FILENAME).toBe('data_touyu_uriage.csv');
    expect(DATA_NYUKO_CSV_FILENAME).toBe('data_nyuko.csv');

    expect(createEmptyChikettoRows()).toEqual([]);
    expect(createEmptyTouyuUriageRows()).toEqual([]);
    expect(createEmptyNyukoRows()).toEqual([]);

    expect(
      toChikettoCsvCells({
        id: 1,
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        meisaibangou: 1,
        chikettono: 'A001',
        tantoucode: 5,
        chikettokubun: 1,
        uriagesumikubun: 0,
        uriagehiduke: '2026/12/15',
      }),
    ).toHaveLength(11);

    expect(
      toTouyuUriageCsvCells({
        id: 1,
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        meisaibangou: 1,
        denpyoubangou: 100,
        uriagehiduke: '2026/12/15',
        uriagejikoku: '10:00',
        uriagetantou: 1,
        syouhincode: '00000002',
        tanka: 110,
        suryou: 18,
        kingaku: 1980,
        syouhizei: 198,
        syouhizeiritu: 10,
        keigenzeiritu: 0,
        genkinkakekubun: 0,
        nyukinkingaku: 0,
        furikaekubun: 0,
        hikazeitanka: 0,
        hikazeikingaku: 0,
        chikettoa: 0,
        chikettob: 0,
        henkin: 0,
        azukarikingaku: 0,
        turisen: 0,
        saikuru: 0,
        jikaiyotei: '',
        ido: '',
        keido: '',
        syukkabasyo: 0,
        soushinflag: 0,
        soushinnichiji: '',
        sakujyoflg: 0,
      }),
    ).toHaveLength(35);

    expect(
      toNyukoCsvCells({
        id: 1,
        rolinanba: 1,
        syouhincode: '00000002',
        hiduke: '2026/12/15',
        meisai: 1,
        ukeireno: 10,
        ukeiresaki: '1',
        ukeiresu: 500,
      }),
    ).toHaveLength(8);

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-touyu-empty-'));
    try {
      for (const fileName of [
        DATA_CHIKETTO_CSV_FILENAME,
        DATA_TOUYU_URIAGE_CSV_FILENAME,
        DATA_NYUKO_CSV_FILENAME,
      ]) {
        const { byteSize } = await writeUtf8BomCsvFile(path.join(tempDir, fileName), []);
        expect(byteSize).toBe(3);
        const buf = await fs.readFile(path.join(tempDir, fileName));
        expect(buf.equals(buildUtf8BomCsvBuffer([]))).toBe(true);
      }
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('maps nyukosaki SQL records (3 cols) with null normalization', () => {
    expect(MASTER_NYUKOSAKI_CSV_FILENAME).toBe('master_nyukosaki.csv');

    const row1 = mapSqlRecordToNyukosaki(
      { ukeiresakicd: 10, ukeiresakimei: '秋田油槽所' },
      0,
    );
    expect(row1).toEqual({
      id: 1,
      ukeiresakicd: 10,
      ukeiresakimei: '秋田油槽所',
    });
    expect(toNyukosakiCsvCells(row1)).toEqual(['1', '10', '秋田油槽所']);

    const row2 = mapSqlRecordToNyukosaki({ ukeiresakicd: null, ukeiresakimei: null }, 1);
    expect(row2).toEqual({
      id: 2,
      ukeiresakicd: 0,
      ukeiresakimei: '',
    });
    expect(toNyukosakiCsvCells(row2)).toHaveLength(3);
  });

  it('maps syouhin_kokyaku SQL records (8 cols) preserving decimals and normalizing nulls', () => {
    expect(MASTER_SYOUHIN_KOKYAKU_CSV_FILENAME).toBe('master_syouhin_kokyaku.csv');

    const row1 = mapSqlRecordToSyouhinKokyaku(
      {
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        syouhincode: '00000002',
        tanka1: 115.5,
        tanka2: 120,
      },
      0,
    );
    expect(row1).toEqual({
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      syouhincode: '00000002',
      tanka1: 115.5,
      tanka2: 120,
    });
    expect(toSyouhinKokyakuCsvCells(row1)).toEqual([
      '1',
      '11',
      '101',
      '1001',
      '0',
      '00000002',
      '115.5',
      '120',
    ]);

    const row2 = mapSqlRecordToSyouhinKokyaku(
      {
        kaisya_code: null,
        chiku_code: null,
        kokyaku_code: null,
        eda_bangou: null,
        syouhincode: null,
        tanka1: null,
        tanka2: null,
      },
      1,
    );
    expect(row2).toEqual({
      id: 2,
      kaisya_code: 0,
      chiku_code: 0,
      kokyaku_code: 0,
      eda_bangou: 0,
      syouhincode: '',
      tanka1: 0,
      tanka2: 0,
    });
    expect(toSyouhinKokyakuCsvCells(row2)).toHaveLength(8);
  });

  it('creates fixed 4-row master_tenki with 3 columns matching VB.NET Create天候テーブル', () => {
    expect(MASTER_TENKI_CSV_FILENAME).toBe('master_tenki.csv');
    const rows = createTenkiRows();

    expect(rows).toEqual([
      { id: 1, tenkicode: 1, hyoujimei: '晴れ' },
      { id: 2, tenkicode: 2, hyoujimei: '曇り' },
      { id: 3, tenkicode: 3, hyoujimei: '雨' },
      { id: 4, tenkicode: 4, hyoujimei: '雪' },
    ]);
    expect(rows.map(toTenkiCsvCells)).toEqual([
      ['1', '1', '晴れ'],
      ['2', '2', '曇り'],
      ['3', '3', '雨'],
      ['4', '4', '雪'],
    ]);
  });
});
