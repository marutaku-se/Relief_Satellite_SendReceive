import type { MasterKokyakuKoyuRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeText } from './valueNormalizer';

export interface SqlServerKokyakuKoyuRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  kokyaku_kana: string | null | undefined;
  kokyaku_kanji: string | null | undefined;
  yubin_bangou1: string | null | undefined;
  yubin_bangou2: string | null | undefined;
  jyusyo1_kanji: string | null | undefined;
  jyusyo2_kanji: string | null | undefined;
  denwa1: string | null | undefined;
  denwa2: string | null | undefined;
  fax: string | null | undefined;
  chizu_bangou: string | null | undefined;
  nyukin_houhou: number | null | undefined;
  seikyu_kubun: number | null | undefined;
  seikyusaki_code: string | null | undefined;
  syouhizeikubun: number | null | undefined;
  syouhizeikubun2: number | null | undefined;
}

export const MASTER_KOKYAKU_KOYU_CSV_FILENAME = 'master_kokyaku_koyu.csv';

/**
 * SQL Server [dbo].[TA-顧客マスタ01(固有)] のレコードを
 * Android SQLite3 master_kokyaku_koyu 用（全34列）の行データへ変換する。
 * SQL Server側に存在しない項目およびNULL項目は、文字列型を ""、数値型を 0 として出力する。
 */
export function mapSqlRecordToKokyakuKoyu(
  record: SqlServerKokyakuKoyuRecord,
  index = 0,
): MasterKokyakuKoyuRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    kokyaku_kana: normalizeText(record.kokyaku_kana),
    kokyaku_kanji: normalizeText(record.kokyaku_kanji),
    yubin_bangou1: normalizeText(record.yubin_bangou1),
    yubin_bangou2: normalizeText(record.yubin_bangou2),
    jyusyo1_kanji: normalizeText(record.jyusyo1_kanji),
    jyusyo2_kanji: normalizeText(record.jyusyo2_kanji),
    denwa1: normalizeText(record.denwa1),
    denwa2: normalizeText(record.denwa2),
    fax: normalizeText(record.fax),
    chizu_bangou: normalizeText(record.chizu_bangou),
    nyukin_houhou: normalizeIntOrZero(record.nyukin_houhou),
    seikyu_kubun: normalizeIntOrZero(record.seikyu_kubun),
    seikyusaki_code: normalizeText(record.seikyusaki_code),
    seikyusaki_mei: '',
    siharaiginkou_code: '',
    siharaisiten_code: '',
    urikake_zandaka: 0,
    hikiotoshi_yotei_bi: '',
    hikiotoshi_yotei_kingaku: 0,
    hikiotoshi_yotei_kekka: 0,
    syouhizeikubun: normalizeIntOrZero(record.syouhizeikubun),
    syouhizeikubun2: normalizeIntOrZero(record.syouhizeikubun2),
    touyukubun: 0,
    mater_bangou: '',
    denpyotenpukubun: 0,
    touyugenkinkakekubun: 0,
    menzeisuryou: 0,
    ido: '',
    keido: '',
  };
}

/**
 * MasterKokyakuKoyuRow をヘッダーなし CSV 出力用のセル配列（全34列）へ変換する。
 */
export function toKokyakuKoyuCsvCells(row: MasterKokyakuKoyuRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    row.kokyaku_kana,
    row.kokyaku_kanji,
    row.yubin_bangou1,
    row.yubin_bangou2,
    row.jyusyo1_kanji,
    row.jyusyo2_kanji,
    row.denwa1,
    row.denwa2,
    row.fax,
    row.chizu_bangou,
    String(row.nyukin_houhou),
    String(row.seikyu_kubun),
    row.seikyusaki_code,
    row.seikyusaki_mei,
    row.siharaiginkou_code,
    row.siharaisiten_code,
    String(row.urikake_zandaka),
    row.hikiotoshi_yotei_bi,
    String(row.hikiotoshi_yotei_kingaku),
    String(row.hikiotoshi_yotei_kekka),
    String(row.syouhizeikubun),
    String(row.syouhizeikubun2),
    String(row.touyukubun),
    row.mater_bangou,
    String(row.denpyotenpukubun),
    String(row.touyugenkinkakekubun),
    String(row.menzeisuryou),
    row.ido,
    row.keido,
  ];
}
