import type { MasterYoukiKouseiRow } from '../../shared/types';
import { normalizeIntOrZero, normalizeNumberOrZero } from './valueNormalizer';

export interface SqlServerYoukiKouseiRecord {
  kaisya_code: number | null | undefined;
  chiku_code: number | null | undefined;
  kokyaku_code: number | null | undefined;
  eda_bangou: number | null | undefined;
  meisai_bangou: number | null | undefined;
  settiyouki_youryou: number | null | undefined;
  settiyouki_honsu1: number | null | undefined;
  setti_youryou1: number | null | undefined;
  koukanyouki_honsu1: number | null | undefined;
  koukan_youryou1: number | null | undefined;
  koukanyouki_honsu2: number | null | undefined;
  koukan_youryou2: number | null | undefined;
}

export const MASTER_YOUKI_KOUSEI_CSV_FILENAME = 'master_youki_kousei.csv';

/**
 * SQL Server [dbo].[TA-顧客マスタ03(容器設置構成)] のレコードを
 * Android SQLite3 master_youki_kousei 用の行データ（全13列）へ変換する。
 * id は抽出順の1始まりの連番を付与する。
 */
export function mapSqlRecordToYoukiKousei(
  record: SqlServerYoukiKouseiRecord,
  index = 0,
): MasterYoukiKouseiRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(record.kaisya_code),
    chiku_code: normalizeIntOrZero(record.chiku_code),
    kokyaku_code: normalizeIntOrZero(record.kokyaku_code),
    eda_bangou: normalizeIntOrZero(record.eda_bangou),
    meisai_bangou: normalizeIntOrZero(record.meisai_bangou),
    settiyouki_youryou: normalizeNumberOrZero(record.settiyouki_youryou),
    settiyouki_honsu1: normalizeIntOrZero(record.settiyouki_honsu1),
    setti_youryou1: normalizeIntOrZero(record.setti_youryou1),
    koukanyouki_honsu1: normalizeIntOrZero(record.koukanyouki_honsu1),
    koukan_youryou1: normalizeIntOrZero(record.koukan_youryou1),
    koukanyouki_honsu2: normalizeIntOrZero(record.koukanyouki_honsu2),
    koukan_youryou2: normalizeIntOrZero(record.koukan_youryou2),
  };
}

/**
 * MasterYoukiKouseiRow をヘッダーなし CSV 出力用のセル配列（全13列）へ変換する。
 */
export function toYoukiKouseiCsvCells(row: MasterYoukiKouseiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisai_bangou),
    String(row.settiyouki_youryou),
    String(row.settiyouki_honsu1),
    String(row.setti_youryou1),
    String(row.koukanyouki_honsu1),
    String(row.koukan_youryou1),
    String(row.koukanyouki_honsu2),
    String(row.koukan_youryou2),
  ];
}
