import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_KUBUN_CSV_FILENAME,
  mapSqlRecordToKubun,
  toKubunCsvCells,
} from '../src/main/export/kubunMapper';

describe('kubunMapper', () => {
  it('maps SQL Server TD-区分テーブル record to 8-column master_kubun row', () => {
    const mapped = mapSqlRecordToKubun(
      {
        kubun1: 1,
        kubun2: 2,
        kubun_code: 10,
        kubunmei1: '区分名A',
        kubunmei2: '区分名B',
        kubunmei3: '区分名C',
        kubunmei4: '区分名D',
      },
      0,
    );

    expect(MASTER_KUBUN_CSV_FILENAME).toBe('master_kubun.csv');
    const cells = toKubunCsvCells(mapped);
    expect(cells).toHaveLength(8);
    expect(cells).toEqual(['1', '1', '2', '10', '区分名A', '区分名B', '区分名C', '区分名D']);
  });

  it('outputs "" for null strings, "0" for null numbers, and writes UTF-8 BOM CRLF CSV', async () => {
    const row1 = mapSqlRecordToKubun(
      {
        kubun1: null,
        kubun2: undefined,
        kubun_code: null,
        kubunmei1: 'テスト,区分',
        kubunmei2: null,
        kubunmei3: undefined,
        kubunmei4: null,
      },
      0,
    );
    const row2 = mapSqlRecordToKubun(
      {
        kubun1: 2,
        kubun2: 0,
        kubun_code: 5,
        kubunmei1: '通常',
        kubunmei2: '',
        kubunmei3: '補助',
        kubunmei4: null,
      },
      1,
    );

    expect(toKubunCsvCells(row1)).toEqual(['1', '0', '0', '0', 'テスト,区分', '', '', '']);

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-kubun-'));
    try {
      const outputPath = path.join(tempDir, MASTER_KUBUN_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, [toKubunCsvCells(row1), toKubunCsvCells(row2)]);

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content.endsWith('\r\n')).toBe(true);
      expect(content.slice(0, -2).split('\r\n')).toEqual([
        '1,0,0,0,"テスト,区分",,,',
        '2,2,0,5,通常,,補助,',
      ]);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
