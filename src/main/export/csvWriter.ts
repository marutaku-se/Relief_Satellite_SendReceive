import fs from 'node:fs/promises';
import path from 'node:path';

const UTF8_BOM = Buffer.from([0xef, 0xbb, 0xbf]);
const CRLF = '\r\n';

/**
 * RFC 4180 に準拠して CSV セルをエスケープする。
 */
export function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * ヘッダー行なし・CRLF 改行の CSV 本文文字列を生成する。
 */
export function formatCsvBody(rows: readonly (readonly string[])[]): string {
  if (rows.length === 0) {
    return '';
  }
  return rows.map((row) => row.map(escapeCsvCell).join(',')).join(CRLF) + CRLF;
}

/**
 * UTF-8 (BOMあり) + CRLF 形式の CSV バイナリバッファを生成する。
 */
export function buildUtf8BomCsvBuffer(rows: readonly (readonly string[])[]): Buffer {
  const body = Buffer.from(formatCsvBody(rows), 'utf8');
  return Buffer.concat([UTF8_BOM, body]);
}

/**
 * 一時ファイル経由で安全に UTF-8 (BOMあり) + CRLF の CSV ファイルを書き出す。
 */
export async function writeUtf8BomCsvFile(
  filePath: string,
  rows: readonly (readonly string[])[],
): Promise<{ byteSize: number }> {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });

  const buffer = buildUtf8BomCsvBuffer(rows);
  const tempPath = path.join(dir, `.tmp-${path.basename(filePath)}-${process.pid}-${Date.now()}`);

  try {
    await fs.writeFile(tempPath, buffer);
    await fs.rename(tempPath, filePath);
  } catch (error) {
    await fs.unlink(tempPath).catch(() => undefined);
    throw error;
  }

  return { byteSize: buffer.byteLength };
}
