import fs from 'node:fs/promises';
import path from 'node:path';
import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type {
  DataChikettoRow,
  DataHaisouHikitoriRirekiRow,
  DataHaisouRirekiRow,
  DataHaisouToritukeRirekiRow,
  DataKenshinKonkaiRow,
  DataKensinRirekiRow,
  DataNyukoRow,
  DataNyukinMeisaiRow,
  DataNyukinRirekiRow,
  DataTouyuUriageRow,
  HaisouHikitoriRow,
  HaisouKonkaiRow,
  HaisouToritukeRow,
  HaisouYoukiMasterRow,
  HaisouYoukiSetifileRow,
  MasterHaisouYoteiRow,
  MasterHyoujiRow,
  MasterKaisyaRow,
  MasterKenshinKakoRow,
  MasterKenshinLeaseRow,
  MasterKenshinRyoukinhyouRow,
  MasterKenshinYoteiRow,
  MasterKensinKaisyaCommentRow,
  MasterKensinRyoukinCommentRow,
  MasterKensinUriageMeisaiRow,
  MasterKinyukikanRow,
  MasterKokyakuKihonRow,
  MasterKokyakuKoyuRow,
  MasterKouzaFurikaeRow,
  MasterKubunRow,
  MasterNichijiSetteiHaisouRow,
  MasterNichijiSetteiKenshinRow,
  MasterNichijiSetteiNyukinRow,
  MasterNichijiSetteiRow,
  MasterNichijiSetteiTouyuRow,
  MasterNyukosakiRow,
  MasterSeikyuJissekiRow,
  MasterSyouhinKokyakuRow,
  MasterSyouhinRow,
  MasterTenkiRow,
  MasterYoukiKouseiRow,
  SqliteExportResult,
} from '../../shared/types';
import {
  SQLITE_DB_FILENAME,
  SQLITE_TABLE_SCHEMAS,
  type SqliteTableKey,
  buildCreateTableSql,
  buildInsertSql,
} from './sqliteSchemas';

export interface SqliteExportDataset {
  kaisya: readonly MasterKaisyaRow[];
  kokyakuKoyu: readonly MasterKokyakuKoyuRow[];
  kokyakuKihon: readonly MasterKokyakuKihonRow[];
  kinyukikan: readonly MasterKinyukikanRow[];
  nichijiSettei: readonly MasterNichijiSetteiRow[];
  nichijiSetteiKenshin: readonly MasterNichijiSetteiKenshinRow[];
  kenshinYotei: readonly MasterKenshinYoteiRow[];
  kenshinKonkai: readonly DataKenshinKonkaiRow[];
  kenshinLease: readonly MasterKenshinLeaseRow[];
  kenshinRyoukinhyou: readonly MasterKenshinRyoukinhyouRow[];
  kenshinKako: readonly MasterKenshinKakoRow[];
  kensinKaisyaComment: readonly MasterKensinKaisyaCommentRow[];
  kensinRyoukinComment: readonly MasterKensinRyoukinCommentRow[];
  kensinUriageMeisai: readonly MasterKensinUriageMeisaiRow[];
  kensinRireki: readonly DataKensinRirekiRow[];
  kouzaFurikae: readonly MasterKouzaFurikaeRow[];
  youkiKousei: readonly MasterYoukiKouseiRow[];
  seikyuJisseki: readonly MasterSeikyuJissekiRow[];
  kubun: readonly MasterKubunRow[];
  hyouji: readonly MasterHyoujiRow[];
  syouhin: readonly MasterSyouhinRow[];
  nichijiSetteiTouyu: readonly MasterNichijiSetteiTouyuRow[];
  chiketto: readonly DataChikettoRow[];
  touyuUriage: readonly DataTouyuUriageRow[];
  nyukosaki: readonly MasterNyukosakiRow[];
  nyuko: readonly DataNyukoRow[];
  syouhinKokyaku: readonly MasterSyouhinKokyakuRow[];
  tenki: readonly MasterTenkiRow[];
  nichijiSetteiHaisou: readonly MasterNichijiSetteiHaisouRow[];
  haisouYotei: readonly MasterHaisouYoteiRow[];
  haisouYoukiMaster: readonly HaisouYoukiMasterRow[];
  haisouYoukiSetifile: readonly HaisouYoukiSetifileRow[];
  haisouKonkai: readonly HaisouKonkaiRow[];
  haisouHikitori: readonly HaisouHikitoriRow[];
  haisouTorituke: readonly HaisouToritukeRow[];
  haisouRireki: readonly DataHaisouRirekiRow[];
  haisouToritukeRireki: readonly DataHaisouToritukeRirekiRow[];
  haisouHikitoriRireki: readonly DataHaisouHikitoriRirekiRow[];
  nichijiSetteiNyukin: readonly MasterNichijiSetteiNyukinRow[];
  nyukinMeisai: readonly DataNyukinMeisaiRow[];
  nyukinRireki: readonly DataNyukinRirekiRow[];
}

export function createEmptySqliteExportDataset(): SqliteExportDataset {
  return {
    kaisya: [],
    kokyakuKoyu: [],
    kokyakuKihon: [],
    kinyukikan: [],
    nichijiSettei: [],
    nichijiSetteiKenshin: [],
    kenshinYotei: [],
    kenshinKonkai: [],
    kenshinLease: [],
    kenshinRyoukinhyou: [],
    kenshinKako: [],
    kensinKaisyaComment: [],
    kensinRyoukinComment: [],
    kensinUriageMeisai: [],
    kensinRireki: [],
    kouzaFurikae: [],
    youkiKousei: [],
    seikyuJisseki: [],
    kubun: [],
    hyouji: [],
    syouhin: [],
    nichijiSetteiTouyu: [],
    chiketto: [],
    touyuUriage: [],
    nyukosaki: [],
    nyuko: [],
    syouhinKokyaku: [],
    tenki: [],
    nichijiSetteiHaisou: [],
    haisouYotei: [],
    haisouYoukiMaster: [],
    haisouYoukiSetifile: [],
    haisouKonkai: [],
    haisouHikitori: [],
    haisouTorituke: [],
    haisouRireki: [],
    haisouToritukeRireki: [],
    haisouHikitoriRireki: [],
    nichijiSetteiNyukin: [],
    nyukinMeisai: [],
    nyukinRireki: [],
  };
}

function toSqlInputValue(value: unknown): SQLInputValue {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'bigint') {
    return value;
  }
  if (typeof value === 'boolean') {
    return value ? 1 : 0;
  }
  return String(value);
}

/**
 * CSV 用行オブジェクトを VB.NET ClassModel_* のカラム名に合わせた辞書へ変換する。
 */
function toSqliteRowRecord(key: SqliteTableKey, row: unknown): Record<string, unknown> {
  if (key === 'youkiKousei') {
    const r = row as MasterYoukiKouseiRow;
    return {
      ...r,
      settiyouki_honsu: r.settiyouki_honsu1,
      setti_youryou: r.setti_youryou1,
    };
  }
  if (key === 'hyouji') {
    const r = row as MasterHyoujiRow;
    return {
      ...r,
      hyouji_mei1: r.hyoujimei1,
      hyouji_mei2: r.hyoujimei2,
    };
  }
  if (key === 'seikyuJisseki') {
    const r = row as MasterSeikyuJissekiRow;
    return {
      ...r,
      konkai_seikyu_kingaku: 0,
    };
  }
  return row as Record<string, unknown>;
}

/**
 * 指定フォルダへ既存の RELIEF.db を削除した上で新規作成し、全21テーブルの定義およびデータを一括登録する。
 */
export async function writeReliefSqliteDatabase(
  outputDir: string,
  dataset: SqliteExportDataset,
): Promise<SqliteExportResult> {
  await fs.mkdir(outputDir, { recursive: true });
  const filePath = path.join(outputDir, SQLITE_DB_FILENAME);

  await Promise.all([
    fs.rm(filePath, { force: true }),
    fs.rm(`${filePath}-journal`, { force: true }),
    fs.rm(`${filePath}-wal`, { force: true }),
    fs.rm(`${filePath}-shm`, { force: true }),
  ]);

  let totalRowCount = 0;
  const db = new DatabaseSync(filePath);
  try {
    db.exec('PRAGMA journal_mode = DELETE; PRAGMA synchronous = OFF;');

    for (const schema of SQLITE_TABLE_SCHEMAS) {
      db.exec(buildCreateTableSql(schema));
    }

    db.exec('BEGIN TRANSACTION');
    try {
      for (const schema of SQLITE_TABLE_SCHEMAS) {
        const rows = dataset[schema.key];
        if (!rows || rows.length === 0) {
          continue;
        }
        const stmt = db.prepare(buildInsertSql(schema));
        for (const row of rows) {
          const record = toSqliteRowRecord(schema.key, row);
          const params = schema.insertColumns.map((col) => toSqlInputValue(record[col]));
          stmt.run(...params);
          totalRowCount += 1;
        }
      }
      db.exec('COMMIT');
    } catch (error) {
      try {
        db.exec('ROLLBACK');
      } catch {
        // ignore rollback error
      }
      throw error;
    }
  } finally {
    db.close();
  }

  const stat = await fs.stat(filePath);
  return {
    filePath,
    fileName: SQLITE_DB_FILENAME,
    tableCount: SQLITE_TABLE_SCHEMAS.length,
    totalRowCount,
    byteSize: stat.size,
    exportedAt: new Date().toISOString(),
  };
}
