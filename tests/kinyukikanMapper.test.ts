import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_KINYUKIKAN_CSV_FILENAME,
  formatKinyukikanName,
  mapSqlRecordToKinyukikan,
  toKinyukikanCsvCells,
} from '../src/main/export/kinyukikanMapper';

describe('kinyukikanMapper', () => {
  it('maps SQL Server TA-金融機関マスタ record to 4-column master_kinyukikan row', () => {
    const mapped = mapSqlRecordToKinyukikan(
      {
        ginkou_code: 1,
        siten_code: 105,
        ginkoumei: 'みずほ銀行  ',
        sitenmei: '  本店営業部',
      },
      0,
    );

    expect(MASTER_KINYUKIKAN_CSV_FILENAME).toBe('master_kinyukikan.csv');
    expect(toKinyukikanCsvCells(mapped)).toEqual([
      '1',
      '1',
      '105',
      'みずほ銀行 本店営業部',
    ]);
  });

  it('handles missing or whitespace-only bank/branch names without extra spaces and null codes as 0', () => {
    expect(formatKinyukikanName('〇〇信用金庫', null)).toBe('〇〇信用金庫');
    expect(formatKinyukikanName('   ', '中央支店')).toBe('中央支店');
    expect(formatKinyukikanName(null, undefined)).toBe('');

    const mapped = mapSqlRecordToKinyukikan(
      {
        ginkou_code: null,
        siten_code: undefined,
        ginkoumei: '  ',
        sitenmei: null,
      },
      2,
    );

    expect(toKinyukikanCsvCells(mapped)).toEqual(['3', '0', '0', '']);
  });

  it('writes headerless UTF-8 BOM CRLF master_kinyukikan.csv with sequential ids', async () => {
    const rows = [
      mapSqlRecordToKinyukikan(
        {
          ginkou_code: 9,
          siten_code: 1,
          ginkoumei: '三菱UFJ銀行',
          sitenmei: '丸の内支店',
        },
        0,
      ),
      mapSqlRecordToKinyukikan(
        {
          ginkou_code: 1234,
          siten_code: 56,
          ginkoumei: 'テスト,銀行',
          sitenmei: null,
        },
        1,
      ),
    ];

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-kinyukikan-'));
    try {
      const outputPath = path.join(tempDir, MASTER_KINYUKIKAN_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, rows.map(toKinyukikanCsvCells));

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content.endsWith('\r\n')).toBe(true);
      expect(content.slice(0, -2).split('\r\n')).toEqual([
        '1,9,1,三菱UFJ銀行 丸の内支店',
        '2,1234,56,"テスト,銀行"',
      ]);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
