import type { MasterSyouhinRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeNumberOrZero, normalizeText } from './valueNormalizer';

export interface SqlServerSyouhinRecord {
  syouhin_code: string | null | undefined;
  syouhin_kanji: string | null | undefined;
  syouhin_kana: string | null | undefined;
  syouhizeikubun: number | null | undefined;
  syouhizeiritu: number | null | undefined;
  keigenzeiritukubun: number | null | undefined;
  hikazei_tanka: number | null | undefined;
  tani: number | null | undefined;
}

export const MASTER_SYOUHIN_CSV_FILENAME = 'master_syouhin.csv';

/**
 * SQL Server [dbo].[TA-商品マスタ] のレコードを
 * Android SQLite3 master_syouhin 用の行データ（全9列）へ変換する。
 * id は抽出順の1始まりの連番を付与する。
 */
export function mapSqlRecordToSyouhin(
  record: SqlServerSyouhinRecord,
  index = 0,
): MasterSyouhinRow {
  return {
    id: index + 1,
    syouhin_code: normalizeText(record.syouhin_code),
    syouhin_kanji: normalizeText(record.syouhin_kanji),
    syouhin_kana: normalizeText(record.syouhin_kana),
    syouhizeikubun: normalizeIntOrZero(record.syouhizeikubun),
    syouhizeiritu: normalizeNumberOrZero(record.syouhizeiritu),
    keigenzeiritukubun: normalizeIntOrZero(record.keigenzeiritukubun),
    hikazei_tanka: normalizeNumberOrZero(record.hikazei_tanka),
    tani: normalizeIntOrZero(record.tani),
  };
}

/**
 * MasterSyouhinRow をヘッダーなし CSV 出力用のセル配列（全9列）へ変換する。
 */
export function toSyouhinCsvCells(row: MasterSyouhinRow): string[] {
  return [
    String(row.id),
    row.syouhin_code,
    row.syouhin_kanji,
    row.syouhin_kana,
    String(row.syouhizeikubun),
    String(row.syouhizeiritu),
    String(row.keigenzeiritukubun),
    String(row.hikazei_tanka),
    String(row.tani),
  ];
}
