import { describe, expect, it } from 'vitest';
import { parseMdbCommentsPayload, readHhtMdbComments } from '../src/main/db/mdbReader';
import {
  MASTER_KENSIN_KAISYA_COMMENT_CSV_FILENAME,
  MASTER_KENSIN_RYOUKIN_COMMENT_CSV_FILENAME,
  mapRecordToKensinKaisyaComment,
  mapRecordToKensinRyoukinComment,
  parseCodeToIntOrZero,
  toKensinKaisyaCommentCsvCells,
  toKensinRyoukinCommentCsvCells,
} from '../src/main/export/kenshinCommentMapper';

describe('kenshinCommentMapper and mdbReader', () => {
  it('normalizes zero-padded codes and trims trailing spaces from comment texts', () => {
    expect(MASTER_KENSIN_KAISYA_COMMENT_CSV_FILENAME).toBe('master_kensin_kaisya_comment.csv');
    expect(MASTER_KENSIN_RYOUKIN_COMMENT_CSV_FILENAME).toBe('master_kensin_ryoukin_comment.csv');
    expect(parseCodeToIntOrZero('0012')).toBe(12);
    expect(parseCodeToIntOrZero('')).toBe(0);
    expect(parseCodeToIntOrZero(null)).toBe(0);

    const kaisya = mapRecordToKensinKaisyaComment(
      { code: '0011', comment1: 'お知らせ1   ', comment2: null, comment3: 'お知らせ3　' },
      0,
    );
    expect(toKensinKaisyaCommentCsvCells(kaisya)).toEqual(['1', '11', 'お知らせ1', '', 'お知らせ3']);

    const ryoukin = mapRecordToKensinRyoukinComment(
      { code: 5, comment1: '料金説明1', comment2: '料金説明2', comment3: '' },
      1,
    );
    expect(toKensinRyoukinCommentCsvCells(ryoukin)).toEqual([
      '2',
      '5',
      '料金説明1',
      '料金説明2',
      '',
    ]);
  });

  it('parses PowerShell ConvertTo-Json single-object and array payloads sorted ascending by code', () => {
    expect(parseMdbCommentsPayload('')).toEqual({ kaisyaComments: [], ryoukinComments: [] });

    const singleObjPayload = JSON.stringify({
      kaisyaComments: { code: '002', comment1: '単独行', comment2: '', comment3: '' },
      ryoukinComments: [
        { code: '20', comment1: '後', comment2: '', comment3: '' },
        { code: '03', comment1: '先', comment2: '', comment3: '' },
      ],
    });

    const parsed = parseMdbCommentsPayload(singleObjPayload);
    expect(parsed.kaisyaComments).toEqual([
      { id: 1, kaisya_code: 2, comment1: '単独行', comment2: '', comment3: '' },
    ]);
    expect(parsed.ryoukinComments).toEqual([
      { id: 1, ryoukin_code: 3, comment1: '先', comment2: '', comment3: '' },
      { id: 2, ryoukin_code: 20, comment1: '後', comment2: '', comment3: '' },
    ]);
  });

  it('returns empty arrays when mdbPath is empty and throws when file does not exist', async () => {
    expect(await readHhtMdbComments('')).toEqual({ kaisyaComments: [], ryoukinComments: [] });
    expect(await readHhtMdbComments('   ')).toEqual({ kaisyaComments: [], ryoukinComments: [] });

    await expect(readHhtMdbComments('Z:\\nonexistent\\missing_hht.mdb')).rejects.toThrow(
      /見つかりません/,
    );
  });
});
