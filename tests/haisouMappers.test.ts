import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildUtf8BomCsvBuffer, writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  HAISOU_HIKITORI_CSV_FILENAME,
  mapSqlRecordToHaisouHikitori,
  toHaisouHikitoriCsvCells,
} from '../src/main/export/haisouHikitoriMapper';
import {
  DATA_HAISOU_HIKITORI_RIREKI_CSV_FILENAME,
  createEmptyHaisouHikitoriRirekiRows,
  toHaisouHikitoriRirekiCsvCells,
} from '../src/main/export/haisouHikitoriRirekiMapper';
import {
  HAISOU_KONKAI_CSV_FILENAME,
  createEmptyHaisouKonkaiRows,
  toHaisouKonkaiCsvCells,
} from '../src/main/export/haisouKonkaiMapper';
import {
  DATA_HAISOU_RIREKI_CSV_FILENAME,
  createEmptyHaisouRirekiRows,
  toHaisouRirekiCsvCells,
} from '../src/main/export/haisouRirekiMapper';
import {
  HAISOU_TORITUKE_CSV_FILENAME,
  createEmptyHaisouToritukeRows,
  toHaisouToritukeCsvCells,
} from '../src/main/export/haisouToritukeMapper';
import {
  DATA_HAISOU_TORITUKE_RIREKI_CSV_FILENAME,
  createEmptyHaisouToritukeRirekiRows,
  toHaisouToritukeRirekiCsvCells,
} from '../src/main/export/haisouToritukeRirekiMapper';
import {
  MASTER_HAISOU_YOTEI_CSV_FILENAME,
  mapSqlRecordToHaisouYotei,
  toHaisouYoteiCsvCells,
} from '../src/main/export/haisouYoteiMapper';
import {
  HAISOU_YOUKI_MASTER_CSV_FILENAME,
  mapSqlRecordToHaisouYoukiMaster,
  toHaisouYoukiMasterCsvCells,
} from '../src/main/export/haisouYoukiMasterMapper';
import {
  HAISOU_YOUKI_SETIFILE_CSV_FILENAME,
  mapSqlRecordToHaisouYoukiSetifile,
  toHaisouYoukiSetifileCsvCells,
} from '../src/main/export/haisouYoukiSetifileMapper';
import {
  MASTER_NICHIJI_SETTEI_HAISOU_CSV_FILENAME,
  createNichijiSetteiHaisouRow,
  toNichijiSetteiHaisouCsvCells,
} from '../src/main/export/nichijiSetteiHaisouMapper';

describe('Haisou mappers', () => {
  it('creates fixed 1-row master_nichiji_settei_haisou with 3 columns matching VB.NET defaults', () => {
    expect(MASTER_NICHIJI_SETTEI_HAISOU_CSV_FILENAME).toBe('master_nichiji_settei_haisou.csv');
    const row = createNichijiSetteiHaisouRow(new Date(2026, 11, 16, 9, 30, 0));

    expect(row).toEqual({
      id: 1,
      hiduke: '2026/12/16',
      tantousya_code: 0,
    });
    expect(toNichijiSetteiHaisouCsvCells(row)).toEqual(['1', '2026/12/16', '0']);
  });

  it('maps haisou_yotei SQL records (6 cols) with null normalization', () => {
    expect(MASTER_HAISOU_YOTEI_CSV_FILENAME).toBe('master_haisou_yotei.csv');

    const row1 = mapSqlRecordToHaisouYotei(
      {
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        haisou_jyunro: '0100',
      },
      0,
    );
    expect(row1).toEqual({
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      haisou_jyunro: '0100',
    });
    expect(toHaisouYoteiCsvCells(row1)).toEqual(['1', '11', '101', '1001', '0', '0100']);

    const row2 = mapSqlRecordToHaisouYotei(
      {
        kaisya_code: null,
        chiku_code: null,
        kokyaku_code: null,
        eda_bangou: null,
        haisou_jyunro: null,
      },
      1,
    );
    expect(row2).toEqual({
      id: 2,
      kaisya_code: 0,
      chiku_code: 0,
      kokyaku_code: 0,
      eda_bangou: 0,
      haisou_jyunro: '',
    });
    expect(toHaisouYoteiCsvCells(row2)).toHaveLength(6);
  });

  it('maps haisou_youki_master SQL records (10 cols) preserving decimals and camelCase date fields', () => {
    expect(HAISOU_YOUKI_MASTER_CSV_FILENAME).toBe('haisou_youki_master.csv');

    const row1 = mapSqlRecordToHaisouYoukiMaster(
      {
        youkisyoyukaisya: 11,
        youkibangou: '123456789',
        barcode: '001123456789',
        kigou: 'AB',
        bangou: '12345',
        youryou: 50.5,
        seizounengetu: '2020/05/01',
        saishinKensaNengetu: '2024/05/01',
        jikaiKensaNengetu: '2029/05/01',
      },
      0,
    );
    expect(row1).toEqual({
      id: 1,
      youkisyoyukaisya: 11,
      youkibangou: '123456789',
      barcode: '001123456789',
      kigou: 'AB',
      bangou: '12345',
      youryou: 50.5,
      seizounengetu: '2020/05/01',
      saishinKensaNengetu: '2024/05/01',
      jikaiKensaNengetu: '2029/05/01',
    });
    expect(toHaisouYoukiMasterCsvCells(row1)).toEqual([
      '1',
      '11',
      '123456789',
      '001123456789',
      'AB',
      '12345',
      '50.5',
      '2020/05/01',
      '2024/05/01',
      '2029/05/01',
    ]);

    const row2 = mapSqlRecordToHaisouYoukiMaster(
      {
        youkisyoyukaisya: null,
        youkibangou: null,
        barcode: null,
        kigou: null,
        bangou: null,
        youryou: null,
        seizounengetu: null,
        saishinKensaNengetu: null,
        jikaiKensaNengetu: null,
      },
      1,
    );
    expect(row2.youryou).toBe(0);
    expect(row2.saishinKensaNengetu).toBe('');
    expect(toHaisouYoukiMasterCsvCells(row2)).toHaveLength(10);
  });

  it('maps haisou_youki_setifile (10 cols) and haisou_hikitori (8 cols) SQL records', () => {
    expect(HAISOU_YOUKI_SETIFILE_CSV_FILENAME).toBe('haisou_youki_setifile.csv');
    expect(HAISOU_HIKITORI_CSV_FILENAME).toBe('haisou_hikitori.csv');

    const setiRow = mapSqlRecordToHaisouYoukiSetifile(
      {
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        meisaibangou: 1,
        haisouhiduke: '2026/12/01',
        youkibangou: '00001234',
        kigou: 'CD',
        bangou: '1234',
      },
      0,
    );
    expect(setiRow).toEqual({
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      meisaibangou: 1,
      haisouhiduke: '2026/12/01',
      youkibangou: '00001234',
      kigou: 'CD',
      bangou: '1234',
    });
    expect(toHaisouYoukiSetifileCsvCells(setiRow)).toHaveLength(10);

    const hikitoriRow = mapSqlRecordToHaisouHikitori(
      {
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        meisai_no: 1,
        youki_bangou: '00001234',
        hikitori_flg: 0,
      },
      0,
    );
    expect(hikitoriRow).toEqual({
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      meisai_no: 1,
      youki_bangou: '00001234',
      hikitori_flg: 0,
    });
    expect(toHaisouHikitoriCsvCells(hikitoriRow)).toEqual([
      '1',
      '11',
      '101',
      '1001',
      '0',
      '1',
      '00001234',
      '0',
    ]);
  });

  it('creates BOM-only empty CSV files for konkai (31), torituke (8), rireki (11), torituke_rireki (13), and hikitori_rireki (13)', async () => {
    expect(HAISOU_KONKAI_CSV_FILENAME).toBe('haisou_konkai.csv');
    expect(HAISOU_TORITUKE_CSV_FILENAME).toBe('haisou_torituke.csv');
    expect(DATA_HAISOU_RIREKI_CSV_FILENAME).toBe('data_haisou_rireki.csv');
    expect(DATA_HAISOU_TORITUKE_RIREKI_CSV_FILENAME).toBe('data_haisou_torituke_rireki.csv');
    expect(DATA_HAISOU_HIKITORI_RIREKI_CSV_FILENAME).toBe('data_haisou_hikitori_rireki.csv');

    expect(createEmptyHaisouKonkaiRows()).toEqual([]);
    expect(createEmptyHaisouToritukeRows()).toEqual([]);
    expect(createEmptyHaisouRirekiRows()).toEqual([]);
    expect(createEmptyHaisouToritukeRirekiRows()).toEqual([]);
    expect(createEmptyHaisouHikitoriRirekiRows()).toEqual([]);

    expect(
      toHaisouKonkaiCsvCells({
        id: 1,
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        tantou_bangou: 1,
        konkai_haisou_hidule: '2026/12/16',
        konkai_haisou_sishin: 10.5,
        konkai_haisou_siyouryou: 2.5,
        hoan_tenken1: 0,
        hoan_tenken2: 0,
        hoan_tenken3: 0,
        hoan_tenken4: 0,
        hoan_tenken5: 0,
        hoan_tenken6: 0,
        hoan_tenken7: 0,
        hoan_tenken8: 0,
        hoan_tenken9: 0,
        hoan_tenken10: 0,
        hoan_tenken11: 0,
        hoan_tenken12: 0,
        hoan_tenken13: 0,
        hoan_tenken14: 0,
        hoan_tenken15: 0,
        hoan_tenken16: 0,
        hoan_tenken17: 0,
        hoan_tenken18: 0,
        hoan_tenken19: 0,
        hoan_tenken20: 0,
        maikon: 0,
        haisousumi_flg: 0,
      }),
    ).toHaveLength(31);

    expect(
      toHaisouToritukeCsvCells({
        id: 1,
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        meisai_no: 1,
        youki_bangou: '00001234',
        torituke_flg: 0,
      }),
    ).toHaveLength(8);

    expect(
      toHaisouRirekiCsvCells({
        id: 1,
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        meisai_bangou: 1,
        hiduke: '2026/12/16',
        jikoku: '09:30',
        sisin: 12.3,
        siyouryou: 3.1,
        insatsu_flg: 0,
      }),
    ).toHaveLength(11);

    expect(
      toHaisouToritukeRirekiCsvCells({
        id: 1,
        haisou_rireki_id: 1,
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        meisai_bangou: 1,
        hiduke: '2026/12/16',
        jikoku: '09:30',
        kigou: 'AB',
        bangou: '1234',
        youki_bangou: '00001234',
        insatsu_flg: 0,
      }),
    ).toHaveLength(13);

    expect(
      toHaisouHikitoriRirekiCsvCells({
        id: 1,
        haisou_rireki_id: 1,
        kaisya_code: 11,
        chiku_code: 101,
        kokyaku_code: 1001,
        eda_bangou: 0,
        meisai_bangou: 1,
        hiduke: '2026/12/16',
        jikoku: '09:30',
        kigou: 'AB',
        bangou: '1234',
        youki_bangou: '00001234',
        insatsu_flg: 0,
      }),
    ).toHaveLength(13);

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-haisou-empty-'));
    try {
      for (const fileName of [
        HAISOU_KONKAI_CSV_FILENAME,
        HAISOU_TORITUKE_CSV_FILENAME,
        DATA_HAISOU_RIREKI_CSV_FILENAME,
        DATA_HAISOU_TORITUKE_RIREKI_CSV_FILENAME,
        DATA_HAISOU_HIKITORI_RIREKI_CSV_FILENAME,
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
});
