import type {
  MasterKensinKaisyaCommentRow,
  MasterKensinRyoukinCommentRow,
} from '../../shared/types';
import { normalizeText } from './valueNormalizer';

export const MASTER_KENSIN_KAISYA_COMMENT_CSV_FILENAME = 'master_kensin_kaisya_comment.csv';
export const MASTER_KENSIN_RYOUKIN_COMMENT_CSV_FILENAME = 'master_kensin_ryoukin_comment.csv';

export interface RawKenshinCommentRecord {
  code: number | string | null | undefined;
  comment1?: string | null;
  comment2?: string | null;
  comment3?: string | null;
}

/**
 * MDB のコード列（数値またはゼロ埋め文字列等）を整数へ正規化する。
 */
export function parseCodeToIntOrZero(value: number | string | null | undefined): number {
  if (value === null || value === undefined) {
    return 0;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? Math.trunc(value) : 0;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return 0;
  }
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function normalizeCommentText(value: string | null | undefined): string {
  return normalizeText(value).trimEnd();
}

/**
 * HHT.MDB [THT-検針コメント(お知らせ)] のレコードを
 * Android SQLite3 master_kensin_kaisya_comment 用の行データ（全5列）へ変換する。
 */
export function mapRecordToKensinKaisyaComment(
  record: RawKenshinCommentRecord,
  index = 0,
): MasterKensinKaisyaCommentRow {
  return {
    id: index + 1,
    kaisya_code: parseCodeToIntOrZero(record.code),
    comment1: normalizeCommentText(record.comment1),
    comment2: normalizeCommentText(record.comment2),
    comment3: normalizeCommentText(record.comment3),
  };
}

/**
 * MasterKensinKaisyaCommentRow を CSV 1行分のセル配列（5列）へ変換する。
 */
export function toKensinKaisyaCommentCsvCells(row: MasterKensinKaisyaCommentRow): string[] {
  return [String(row.id), String(row.kaisya_code), row.comment1, row.comment2, row.comment3];
}

/**
 * HHT.MDB [THT-検針コメント] のレコードを
 * Android SQLite3 master_kensin_ryoukin_comment 用の行データ（全5列）へ変換する。
 */
export function mapRecordToKensinRyoukinComment(
  record: RawKenshinCommentRecord,
  index = 0,
): MasterKensinRyoukinCommentRow {
  return {
    id: index + 1,
    ryoukin_code: parseCodeToIntOrZero(record.code),
    comment1: normalizeCommentText(record.comment1),
    comment2: normalizeCommentText(record.comment2),
    comment3: normalizeCommentText(record.comment3),
  };
}

/**
 * MasterKensinRyoukinCommentRow を CSV 1行分のセル配列（5列）へ変換する。
 */
export function toKensinRyoukinCommentCsvCells(row: MasterKensinRyoukinCommentRow): string[] {
  return [String(row.id), String(row.ryoukin_code), row.comment1, row.comment2, row.comment3];
}
