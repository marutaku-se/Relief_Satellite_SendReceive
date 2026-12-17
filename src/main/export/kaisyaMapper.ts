import type { MasterKaisyaRow } from '../../shared/types';
import { normalizeNullableInt, normalizeText } from './valueNormalizer';

export interface SqlServerKaisyaRecord {
  kaisya_code: number | null | undefined;
  kaisyamei: string | null | undefined;
  jyusyo1: string | null | undefined;
  jyusyo2: string | null | undefined;
  denwabangou: string | null | undefined;
  ryoukinhyou_siyoukaisya: number | null | undefined;
}

export const MASTER_KAISYA_CSV_FILENAME = 'master_kaisya.csv';

export const MASTER_KAISYA_COLUMNS = [
  'id',
  'kaisya_code',
  'kaisyamei',
  'jyusyo1',
  'jyusyo2',
  'denwabangou',
  'tourokubangou',
  'ryoukinhyou_siyoukaisya',
] as const;

/**
 * SQL Server [dbo].[TA-会社マスタ] のレコードを
 * Android SQLite3 master_kaisya 用の行データへ変換する。
 * id は抽出順の1始まりの連番を付与する。
 */
export function mapSqlRecordToMasterKaisya(
  record: SqlServerKaisyaRecord,
  index = 0,
): MasterKaisyaRow {
  return {
    id: index + 1,
    kaisya_code: normalizeNullableInt(record.kaisya_code),
    kaisyamei: normalizeText(record.kaisyamei),
    jyusyo1: normalizeText(record.jyusyo1),
    jyusyo2: normalizeText(record.jyusyo2),
    denwabangou: normalizeText(record.denwabangou),
    tourokubangou: '',
    ryoukinhyou_siyoukaisya: normalizeNullableInt(record.ryoukinhyou_siyoukaisya),
  };
}

/**
 * MasterKaisyaRow をヘッダーなし CSV 出力用のセル配列（全8列）へ変換する。
 */
export function toMasterKaisyaCsvCells(row: MasterKaisyaRow): string[] {
  return [
    String(row.id),
    row.kaisya_code === null ? '' : String(row.kaisya_code),
    row.kaisyamei,
    row.jyusyo1,
    row.jyusyo2,
    row.denwabangou,
    row.tourokubangou,
    row.ryoukinhyou_siyoukaisya === null ? '' : String(row.ryoukinhyou_siyoukaisya),
  ];
}
