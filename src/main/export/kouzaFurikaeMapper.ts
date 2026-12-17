import type { MasterKouzaFurikaeRow } from '../../shared/types';
import { normalizeBitOrZero, normalizeIntOrZero, normalizeText } from './valueNormalizer';

export interface SqlServerKouzaFurikaeRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  rireki_bangou: number | null | undefined;
  nyukin_houhou: number | null | undefined;
  nengetu: string | null | undefined;
  simebi: number | null | undefined;
  ginkou_bangou: number | null | undefined;
  siten_bangou: number | null | undefined;
  yokin_syubetu: number | null | undefined;
  hikiotoshibi: string | null | undefined;
  furikaekekkacode: number | null | undefined;
  seikyu_kingaku: number | null | undefined;
  nyukinsakusei_flg: boolean | number | null | undefined;
}

export const MASTER_KOUZA_FURIKAE_CSV_FILENAME = 'master_kouza_furikae.csv';

/**
 * SQL Server [dbo].[TC-口座振替ファイル] のレコードを
 * Android SQLite3 master_kouza_furikae 用の行データ（全16列）へ変換する。
 * id は抽出順の1始まりの連番を付与する。
 */
export function mapSqlRecordToKouzaFurikae(
  record: SqlServerKouzaFurikaeRecord,
  index = 0,
): MasterKouzaFurikaeRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    rireki_bangou: normalizeIntOrZero(record.rireki_bangou),
    nyukin_houhou: normalizeIntOrZero(record.nyukin_houhou),
    nengetu: normalizeText(record.nengetu),
    simebi: normalizeIntOrZero(record.simebi),
    ginkou_bangou: normalizeIntOrZero(record.ginkou_bangou),
    siten_bangou: normalizeIntOrZero(record.siten_bangou),
    yokin_syubetu: normalizeIntOrZero(record.yokin_syubetu),
    hikiotoshibi: normalizeText(record.hikiotoshibi),
    furikaekekkacode: normalizeIntOrZero(record.furikaekekkacode),
    seikyu_kingaku: normalizeIntOrZero(record.seikyu_kingaku),
    nyukinsakusei_flg: normalizeBitOrZero(record.nyukinsakusei_flg),
  };
}

/**
 * MasterKouzaFurikaeRow をヘッダーなし CSV 出力用のセル配列（全16列）へ変換する。
 */
export function toKouzaFurikaeCsvCells(row: MasterKouzaFurikaeRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.rireki_bangou),
    String(row.nyukin_houhou),
    row.nengetu,
    String(row.simebi),
    String(row.ginkou_bangou),
    String(row.siten_bangou),
    String(row.yokin_syubetu),
    row.hikiotoshibi,
    String(row.furikaekekkacode),
    String(row.seikyu_kingaku),
    String(row.nyukinsakusei_flg),
  ];
}
