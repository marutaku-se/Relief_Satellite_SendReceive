import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  buildUtf8BomCsvBuffer,
  escapeCsvCell,
  formatCsvBody,
  writeUtf8BomCsvFile,
} from '../src/main/export/csvWriter';

describe('csvWriter', () => {
  it('escapes commas, double quotes, and newlines per RFC 4180', () => {
    expect(escapeCsvCell('abc')).toBe('abc');
    expect(escapeCsvCell('a,b')).toBe('"a,b"');
    expect(escapeCsvCell('a"b')).toBe('"a""b"');
    expect(escapeCsvCell('a\nb')).toBe('"a\nb"');
  });

  it('formats headerless rows with CRLF line endings', () => {
    const body = formatCsvBody([
      ['1', '株式会社A', '住所1', '', '03-0000-0000', '', '1'],
      ['2', '株式会社"B"', '東京都,港区', '2F', '', '', '0'],
    ]);

    expect(body).toBe(
      '1,株式会社A,住所1,,03-0000-0000,,1\r\n' +
        '2,"株式会社""B""","東京都,港区",2F,,,0\r\n',
    );
  });

  it('prepends UTF-8 BOM (EF BB BF) to buffer and file', async () => {
    const rows = [['100', 'テスト会社', '住所', '', '0120-000-000', '', '1']];
    const buffer = buildUtf8BomCsvBuffer(rows);

    expect(buffer[0]).toBe(0xef);
    expect(buffer[1]).toBe(0xbb);
    expect(buffer[2]).toBe(0xbf);
    expect(buffer.subarray(3).toString('utf8')).toBe(
      '100,テスト会社,住所,,0120-000-000,,1\r\n',
    );

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-csv-test-'));
    try {
      const targetPath = path.join(tempDir, 'master_kaisya.csv');
      const { byteSize } = await writeUtf8BomCsvFile(targetPath, rows);
      const written = await fs.readFile(targetPath);

      expect(byteSize).toBe(buffer.byteLength);
      expect(written.equals(buffer)).toBe(true);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
