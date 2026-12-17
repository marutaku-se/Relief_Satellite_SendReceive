import type { DataTouyuUriageRow } from '../../shared/types';

export const DATA_TOUYU_URIAGE_CSV_FILENAME = 'data_touyu_uriage.csv';

/**
 * 灯油売上データは端末側で登録する空テーブル（Create売上データ準拠）のため、常に0行配列を返す。
 */
export function createEmptyTouyuUriageRows(): DataTouyuUriageRow[] {
  return [];
}

/**
 * DataTouyuUriageRow を CSV 1行分のセル配列（全35列）へ変換する。
 */
export function toTouyuUriageCsvCells(row: DataTouyuUriageRow): string[] {
  return [
    String(row.id),
    String(row.kaisya_code),
    String(row.chiku_code),
    String(row.kokyaku_code),
    String(row.eda_bangou),
    String(row.meisaibangou),
    String(row.denpyoubangou),
    row.uriagehiduke,
    row.uriagejikoku,
    String(row.uriagetantou),
    row.syouhincode,
    String(row.tanka),
    String(row.suryou),
    String(row.kingaku),
    String(row.syouhizei),
    String(row.syouhizeiritu),
    String(row.keigenzeiritu),
    String(row.genkinkakekubun),
    String(row.nyukinkingaku),
    String(row.furikaekubun),
    String(row.hikazeitanka),
    String(row.hikazeikingaku),
    String(row.chikettoa),
    String(row.chikettob),
    String(row.henkin),
    String(row.azukarikingaku),
    String(row.turisen),
    String(row.saikuru),
    row.jikaiyotei,
    row.ido,
    row.keido,
    String(row.syukkabasyo),
    String(row.soushinflag),
    row.soushinnichiji,
    String(row.sakujyoflg),
  ];
}
