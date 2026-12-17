import type { DataKenshinKonkaiRow, MasterKenshinYoteiRow } from '../../shared/types';
import { normalizeIntOrZero } from './valueNormalizer';

export const DATA_KENSHIN_KONKAI_CSV_FILENAME = 'data_kenshin_konkai.csv';

/**
 * ガス検針_検針予定顧客（または顧客キー）から
 * Android SQLite3 data_kenshin_konkai 用の初期行データ（全40列）を生成する。
 */
export function mapKenshinYoteiToKenshinKonkai(
  customer: Pick<
    MasterKenshinYoteiRow,
    'kaisya_code' | 'chiku_code' | 'kokyaku_code' | 'eda_bangou'
  >,
  index = 0,
): DataKenshinKonkaiRow {
  return {
    id: index + 1,
    kaisya_code: normalizeIntOrZero(customer.kaisya_code),
    chiku_code: normalizeIntOrZero(customer.chiku_code),
    kokyaku_code: normalizeIntOrZero(customer.kokyaku_code),
    eda_bangou: normalizeIntOrZero(customer.eda_bangou),
    tantousya: 0,
    kensin_hiduke: '0000/00/00',
    kensin_sisin: 0,
    kensin_siyouryou: 0,
    gasryoukin: 0,
    syouhizei: 0,
    rease_ryoukin: 0,
    rease_syouhizei: 0,
    nyukin_hiduke: '0000/00/00',
    nyukin_kingaku: 0,
    nebikii_kingaku: 0,
    uriage_nebiki: 0,
    hoan_tenken1: 0,
    hoan_tenken2: 0,
    hoan_tenken3: 0,
    hoan_tenken4: 0,
    hoan_tenken5: 0,
    hoan_tenken6: 0,
    hoan_tenken7: 0,
    hoan_tenken8: 0,
    hoan_tenken9: 0,
    hoan_tenken10: 0,
    hoan_tenken11: 0,
    hoan_tenken12: 0,
    hoan_tenken13: 0,
    hoan_tenken14: 0,
    hoan_tenken15: 0,
    hoan_tenken16: 0,
    hoan_tenken17: 0,
    hoan_tenken18: 0,
    hoan_tenken19: 0,
    hoan_tenken20: 0,
    mater_lamp: 0,
    ido: '',
    keido: '',
  };
}

/**
 * DataKenshinKonkaiRow を CSV 1行分のセル配列（40列）へ変換する。
 */
export function toKenshinKonkaiCsvCells(row: DataKenshinKonkaiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.tantousya),
    row.kensin_hiduke,
    String(row.kensin_sisin),
    String(row.kensin_siyouryou),
    String(row.gasryoukin),
    String(row.syouhizei),
    String(row.rease_ryoukin),
    String(row.rease_syouhizei),
    row.nyukin_hiduke,
    String(row.nyukin_kingaku),
    String(row.nebikii_kingaku),
    String(row.uriage_nebiki),
    String(row.hoan_tenken1),
    String(row.hoan_tenken2),
    String(row.hoan_tenken3),
    String(row.hoan_tenken4),
    String(row.hoan_tenken5),
    String(row.hoan_tenken6),
    String(row.hoan_tenken7),
    String(row.hoan_tenken8),
    String(row.hoan_tenken9),
    String(row.hoan_tenken10),
    String(row.hoan_tenken11),
    String(row.hoan_tenken12),
    String(row.hoan_tenken13),
    String(row.hoan_tenken14),
    String(row.hoan_tenken15),
    String(row.hoan_tenken16),
    String(row.hoan_tenken17),
    String(row.hoan_tenken18),
    String(row.hoan_tenken19),
    String(row.hoan_tenken20),
    String(row.mater_lamp),
    row.ido,
    row.keido,
  ];
}
