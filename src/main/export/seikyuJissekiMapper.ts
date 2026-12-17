import type { MasterSeikyuJissekiRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export interface SqlServerSeikyuJissekiRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  seikyu_hiduke: string | null | undefined;
  zenkai_seikyu_kingaku: number | null | undefined;
  konkai_nyukin_kingaku: number | null | undefined;
  konkai_cyousei_kingaku: number | null | undefined;
  konkai_uriage_kingaku: number | null | undefined;
  konkai_syouhizei: number | null | undefined;
  konkai_keiyuzei: number | null | undefined;
}

export const MASTER_SEIKYU_JISSEKI_CSV_FILENAME = 'master_seikyu_jisseki.csv';

/**
 * SQL Server [dbo].[TC-顧客実績ファイル2(請求)] のレコードを
 * Android SQLite3 master_seikyu_jisseki 用の行データ（全12列）へ変換する。
 * id は抽出順の1始まりの連番を付与する。
 */
export function mapSqlRecordToSeikyuJisseki(
  record: SqlServerSeikyuJissekiRecord,
  index = 0,
): MasterSeikyuJissekiRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    seikyu_hiduke: normalizeText(record.seikyu_hiduke),
    zenkai_seikyu_kingaku: normalizeIntOrZero(record.zenkai_seikyu_kingaku),
    konkai_nyukin_kingaku: normalizeIntOrZero(record.konkai_nyukin_kingaku),
    konkai_cyousei_kingaku: normalizeIntOrZero(record.konkai_cyousei_kingaku),
    konkai_uriage_kingaku: normalizeIntOrZero(record.konkai_uriage_kingaku),
    konkai_syouhizei: normalizeIntOrZero(record.konkai_syouhizei),
    konkai_keiyuzei: normalizeIntOrZero(record.konkai_keiyuzei),
  };
}

/**
 * MasterSeikyuJissekiRow をヘッダーなし CSV 出力用のセル配列（全12列）へ変換する。
 */
export function toSeikyuJissekiCsvCells(row: MasterSeikyuJissekiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    row.seikyu_hiduke,
    String(row.zenkai_seikyu_kingaku),
    String(row.konkai_nyukin_kingaku),
    String(row.konkai_cyousei_kingaku),
    String(row.konkai_uriage_kingaku),
    String(row.konkai_syouhizei),
    String(row.konkai_keiyuzei),
  ];
}
