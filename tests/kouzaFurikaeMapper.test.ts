import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_KOUZA_FURIKAE_CSV_FILENAME,
  mapSqlRecordToKouzaFurikae,
  toKouzaFurikaeCsvCells,
} from '../src/main/export/kouzaFurikaeMapper';
import { normalizeBitOrZero } from '../src/main/export/valueNormalizer';

describe('kouzaFurikaeMapper', () => {
  it('maps SQL Server TC-口座振替ファイル record to 16-column master_kouza_furikae row', () => {
    const mapped = mapSqlRecordToKouzaFurikae(
      {
        kaisya_code: 1,
        chiku_code: 2,
        kokyaku_code: 1005,
        eda_bangou: 0,
        rireki_bangou: 0,
        nyukin_houhou: 3,
        nengetu: '2026/12/01',
        simebi: 25,
        ginkou_bangou: 9,
        siten_bangou: 105,
        yokin_syubetu: 1,
        hikiotoshibi: '2026/12/27',
        furikaekekkacode: 0,
        seikyu_kingaku: 12500,
        nyukinsakusei_flg: true,
      },
      0,
    );

    expect(MASTER_KOUZA_FURIKAE_CSV_FILENAME).toBe('master_kouza_furikae.csv');
    const cells = toKouzaFurikaeCsvCells(mapped);
    expect(cells).toHaveLength(16);
    expect(cells).toEqual([
      '1', // 1. id
      '1', // 2. kaisya_code
      '2', // 3. chiku_code
      '1005', // 4. kokyaku_code
      '0', // 5. eda_bangou
      '0', // 6. rireki_bangou
      '3', // 7. nyukin_houhou
      '2026/12/01', // 8. nengetu
      '25', // 9. simebi
      '9', // 10. ginkou_bangou
      '105', // 11. siten_bangou
      '1', // 12. yokin_syubetu
      '2026/12/27', // 13. hikiotoshibi
      '0', // 14. furikaekekkacode
      '12500', // 15. seikyu_kingaku
      '1', // 16. nyukinsakusei_flg
    ]);
  });

  it('normalizes bit flags and outputs "" for null dates, "0" for null numbers', () => {
    expect(normalizeBitOrZero(true)).toBe(1);
    expect(normalizeBitOrZero(false)).toBe(0);
    expect(normalizeBitOrZero(1)).toBe(1);
    expect(normalizeBitOrZero(0)).toBe(0);
    expect(normalizeBitOrZero(null)).toBe(0);
    expect(normalizeBitOrZero(undefined)).toBe(0);

    const mapped = mapSqlRecordToKouzaFurikae(
      {
        kaisya_code: null,
        chiku_code: undefined,
        kokyaku_code: 20,
        eda_bangou: null,
        rireki_bangou: 0,
        nyukin_houhou: null,
        nengetu: null,
        simebi: null,
        ginkou_bangou: null,
        siten_bangou: null,
        yokin_syubetu: null,
        hikiotoshibi: undefined,
        furikaekekkacode: null,
        seikyu_kingaku: null,
        nyukinsakusei_flg: false,
      },
      1,
    );

    expect(toKouzaFurikaeCsvCells(mapped)).toEqual([
      '2',
      '0',
      '0',
      '20',
      '0',
      '0',
      '0',
      '',
      '0',
      '0',
      '0',
      '0',
      '',
      '0',
      '0',
      '0',
    ]);
  });

  it('writes headerless UTF-8 BOM CRLF master_kouza_furikae.csv with sequential ids', async () => {
    const rows = [
      mapSqlRecordToKouzaFurikae(
        {
          kaisya_code: 1,
          chiku_code: 1,
          kokyaku_code: 10,
          eda_bangou: 0,
          rireki_bangou: 0,
          nyukin_houhou: 3,
          nengetu: '2026/12/01',
          simebi: 27,
          ginkou_bangou: 1,
          siten_bangou: 2,
          yokin_syubetu: 1,
          hikiotoshibi: '2026/12/27',
          furikaekekkacode: 0,
          seikyu_kingaku: 5400,
          nyukinsakusei_flg: false,
        },
        0,
      ),
      mapSqlRecordToKouzaFurikae(
        {
          kaisya_code: 1,
          chiku_code: 1,
          kokyaku_code: 20,
          eda_bangou: 0,
          rireki_bangou: 0,
          nyukin_houhou: 3,
          nengetu: '2026/12/01',
          simebi: 27,
          ginkou_bangou: 9,
          siten_bangou: 105,
          yokin_syubetu: 2,
          hikiotoshibi: '2026/12/27',
          furikaekekkacode: 1,
          seikyu_kingaku: 8900,
          nyukinsakusei_flg: true,
        },
        1,
      ),
    ];

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-kouza-'));
    try {
      const outputPath = path.join(tempDir, MASTER_KOUZA_FURIKAE_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, rows.map(toKouzaFurikaeCsvCells));

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content.endsWith('\r\n')).toBe(true);
      expect(content.slice(0, -2).split('\r\n')).toEqual([
        '1,1,1,10,0,0,3,2026/12/01,27,1,2,1,2026/12/27,0,5400,0',
        '2,1,1,20,0,0,3,2026/12/01,27,9,105,2,2026/12/27,1,8900,1',
      ]);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
