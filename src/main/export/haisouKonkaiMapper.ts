import type { HaisouKonkaiRow } from '../../shared/types';

export const HAISOU_KONKAI_CSV_FILENAME = 'haisou_konkai.csv';

/**
 * 配送今回ファイルは端末側で登録する空テーブル（Create配送今回準拠）のため、常に0行配列を返す。
 */
export function createEmptyHaisouKonkaiRows(): HaisouKonkaiRow[] {
  return [];
}

/**
 * HaisouKonkaiRow を CSV 1行分のセル配列（全31列）へ変換する。
 */
export function toHaisouKonkaiCsvCells(row: HaisouKonkaiRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.tantou_bangou),
    row.konkai_haisou_hidule,
    String(row.konkai_haisou_sishin),
    String(row.konkai_haisou_siyouryou),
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
    String(row.maikon),
    String(row.haisousumi_flg),
  ];
}
