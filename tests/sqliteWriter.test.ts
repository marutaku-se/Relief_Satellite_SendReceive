import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { describe, expect, it } from 'vitest';
import { mapKenshinYoteiToKenshinKonkai } from '../src/main/export/kenshinKonkaiMapper';
import { createNichijiSetteiHaisouRow } from '../src/main/export/nichijiSetteiHaisouMapper';
import { createNichijiSetteiNyukinRow } from '../src/main/export/nichijiSetteiNyukinMapper';
import { createNichijiSetteiTouyuRow } from '../src/main/export/nichijiSetteiTouyuMapper';
import { SQLITE_DB_FILENAME, SQLITE_TABLE_SCHEMAS } from '../src/main/export/sqliteSchemas';
import {
  createEmptySqliteExportDataset,
  writeReliefSqliteDatabase,
} from '../src/main/export/sqliteWriter';
import { createTenkiRows } from '../src/main/export/tenkiMapper';

function buildFullSampleDataset() {
  const dataset = createEmptySqliteExportDataset();

  dataset.kaisya = [
    {
      id: 1,
      kaisya_code: 11,
      kaisyamei: 'テストガス株式会社',
      jyusyo1: '秋田県鹿角市',
      jyusyo2: '花輪1-1',
      denwabangou: '0186-00-0000',
      tourokubangou: '',
      ryoukinhyou_siyoukaisya: 11,
    },
  ];
  dataset.kokyakuKoyu = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      kokyaku_kana: 'テスト タロウ',
      kokyaku_kanji: 'テスト 太郎',
      yubin_bangou1: '018',
      yubin_bangou2: '5201',
      jyusyo1_kanji: '花輪',
      jyusyo2_kanji: '',
      denwa1: '0186-11-1111',
      denwa2: '',
      fax: '',
      chizu_bangou: '',
      nyukin_houhou: 1,
      seikyu_kubun: 0,
      seikyusaki_code: '0',
      seikyusaki_mei: '',
      siharaiginkou_code: '',
      siharaisiten_code: '',
      urikake_zandaka: 0,
      hikiotoshi_yotei_bi: '',
      hikiotoshi_yotei_kingaku: 0,
      hikiotoshi_yotei_kekka: 0,
      syouhizeikubun: 1,
      syouhizeikubun2: 0,
      touyukubun: 0,
      mater_bangou: '',
      denpyotenpukubun: 0,
      touyugenkinkakekubun: 0,
      menzeisuryou: 0,
      ido: '',
      keido: '',
    },
  ];
  dataset.kokyakuKihon = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      kyoukyu_kubun: 1,
      youto_kubun: 1,
      sisetsu_kubun: 1,
      cyousatenkenhyou_bangou: 1,
      hoan_senta: 1,
      hoan_tantousya: 10,
      hanbaiten_kyori: 5,
      daikibo_insyokuten: 0,
      kenchiku_kubun: 0,
      kensin_tantousya: 2,
      haisousenta_kubun: 1,
      haisou_tantousya: 3,
      kensin_hiduke: '2026/11/10',
      kensin_sisin: 120.5,
      kensin_sisin2: 0,
      kensin_sisin3: 0,
      kensin_sisin4: 0,
      kensin_sisin5: 0,
      kensin_syouryou: 12.3,
      kensin_hiatari: 0.41,
      metakirikae_hiduke: '1900/01/01',
      kyumeta_sisin: 0,
      sinmeta_sisin: 0,
      kyumeta_siyouryou: 0,
      mater_kansan: 1,
      haiburiddo_kubun: 0,
      kaiheisen_kubun: 1,
      kaiheisen_hiduke: '2020/04/01',
      kaiheisen_sisin: 0,
      ryoukin_no: 1,
      keiyaku_tanka1: 500,
      kihon_ryoukin: 1800,
      kensin_jyunro: '0001',
      haisou_jyunro: '0001',
      kanigas_kubun: 0,
      syutyukanshi_kubun: 0,
      haisou_houshiki: 1,
      koukan_kubun: 1,
      haisou_tantousya_code: 3,
      haisou_oya_code: '',
      haisou_kubun: 1,
      haisouhyou_insatsu_kubun: 1,
      haisou_shiji_kubun: 0,
      haisou_hiduke: '2026/11/01',
      haisou_shishin: 110.2,
      haisou_shiyouryou: 25,
      haisou_1nichi_siyou: 0.5,
      haisou_yoteibi: '2026/12/20',
      haisou_yosoushishin: 135.2,
      haisou_yosou_1nichi_siyou: 0.5,
      gasukirebi: '2027/01/10',
      gasukire_shishin: 150,
    },
  ];
  dataset.kinyukikan = [{ id: 1, ginkou_code: 1, siten_code: 10, kinyukikanmei: 'テスト銀行' }];
  dataset.nichijiSettei = [{ id: 1, hiduke: '2026/12/14', tantousya_code: 0 }];
  dataset.nichijiSetteiKenshin = [
    {
      id: 1,
      hiduke: '2026/12/14',
      tantousya_code: 0,
      syouhizeiritu1: 10,
      syouhizeiritu2: 10,
      keikoku_jyougen: 2,
      keikoku_kagen: 0.7,
      turisen_jyunbikin: 0,
    },
  ];
  dataset.kenshinYotei = [
    { id: 1, kaisya_code: 11, chiku_code: 101, kokyaku_code: 1001, eda_bangou: 0, kensin_jyunro: '0001' },
  ];
  dataset.kenshinKonkai = [
    mapKenshinYoteiToKenshinKonkai({ kaisya_code: 11, chiku_code: 101, kokyaku_code: 1001, eda_bangou: 0 }, 0),
  ];
  dataset.kenshinLease = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      meisai_bangou: 1,
      syouhinmei: '警報器リース',
      kingaku: 300,
      syouhizei: 30,
    },
  ];
  dataset.kenshinRyoukinhyou = [
    {
      id: 1,
      kaisya_code: 11,
      shiten_code: 0,
      syouhin_code: '00000001',
      ryoukin_number: 1,
      meisai_number: 1,
      sikou_kaisibi: '2026/01/01',
      sikou_syuryou: '2026/12/31',
      kingaku_hasukubun: 1,
      kingaku_hasuichi: 0,
      syouhizei_hasukubun: 1,
      syouhizei_hasuiti: 0,
      hasu_housiki: 0,
      hanikeisan_flg: 0,
      kihon_ryoukin: 1800,
      setubi_siyouryoukin: 0,
      nebiki_ryoukin: 0,
      nebiki_ritu: 0,
      siyouryou_hani_kaisi: 0,
      siyouryou_hani_syuryou: 9999,
      tanka: 500,
      nebiki_tanak: 0,
      nebiki_ritu_tanka: 0,
    },
  ];
  dataset.kenshinKako = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      hiduke: '2026/11/10',
      sisin: 120.5,
      siyouryou: 12.3,
      ichinichi_siyouryou: 0.41,
    },
  ];
  dataset.kensinKaisyaComment = [
    { id: 1, kaisya_code: 11, comment1: '会社お知らせ1', comment2: '', comment3: '' },
  ];
  dataset.kensinRyoukinComment = [
    { id: 1, ryoukin_code: 1, comment1: '料金コメント1', comment2: '', comment3: '' },
  ];
  dataset.kensinUriageMeisai = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      meisai_bangou: 1,
      hiduke: '2026/11/20',
      syouhin_code: '00001001',
      syouhin_mei: '修理代',
      kingaku: 2000,
      syouhizei: 200,
      suryou: 1,
      syouhizeiritu: 10,
      keigenzeiritu: 0,
      nyukin_kingaku: 0,
      seikyukoushin_hiduke: '',
    },
  ];
  dataset.kensinRireki = [];
  dataset.kouzaFurikae = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      rireki_bangou: 0,
      nyukin_houhou: 2,
      nengetu: '2026/12/01',
      simebi: 25,
      ginkou_bangou: 1,
      siten_bangou: 10,
      yokin_syubetu: 1,
      hikiotoshibi: '2026/12/27',
      furikaekekkacode: 0,
      seikyu_kingaku: 8000,
      nyukinsakusei_flg: 0,
    },
  ];
  dataset.youkiKousei = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      meisai_bangou: 1,
      settiyouki_youryou: 50,
      settiyouki_honsu1: 2,
      setti_youryou1: 100,
      koukanyouki_honsu1: 1,
      koukan_youryou1: 50,
      koukanyouki_honsu2: 0,
      koukan_youryou2: 0,
    },
  ];
  dataset.seikyuJisseki = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      seikyu_hiduke: '2026/11/25',
      zenkai_seikyu_kingaku: 5000,
      konkai_nyukin_kingaku: 5000,
      konkai_cyousei_kingaku: 0,
      konkai_uriage_kingaku: 7000,
      konkai_syouhizei: 700,
      konkai_keiyuzei: 0,
    },
  ];
  dataset.kubun = [
    {
      id: 1,
      kubun1: 1,
      kubun2: 0,
      kubun_code: 1,
      kubunmei1: 'LPガス',
      kubunmei2: '',
      kubunmei3: '',
      kubunmei4: '',
    },
  ];
  dataset.hyouji = [
    {
      id: 1,
      hyouji_kubun: 1,
      hyouji_code: 10,
      hyoujimei1: '担当者A',
      hyoujimei2: 'タントウA',
    },
  ];
  dataset.syouhin = [
    {
      id: 1,
      syouhin_code: '00000001',
      syouhin_kanji: 'プロパンガス',
      syouhin_kana: 'プロパンガス',
      syouhizeikubun: 1,
      syouhizeiritu: 10,
      keigenzeiritukubun: 0,
      hikazei_tanka: 0,
      tani: 1,
    },
  ];
  dataset.nichijiSetteiTouyu = [createNichijiSetteiTouyuRow(new Date(2026, 11, 15))];
  dataset.nyukosaki = [
    {
      id: 1,
      ukeiresakicd: 10,
      ukeiresakimei: '秋田油槽所',
    },
  ];
  dataset.syouhinKokyaku = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      syouhincode: '00000002',
      tanka1: 115.5,
      tanka2: 120,
    },
  ];
  dataset.tenki = createTenkiRows();
  dataset.nichijiSetteiHaisou = [createNichijiSetteiHaisouRow(new Date(2026, 11, 16))];
  dataset.haisouYotei = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      haisou_jyunro: '0100',
    },
  ];
  dataset.haisouYoukiMaster = [
    {
      id: 1,
      youkisyoyukaisya: 11,
      youkibangou: '123456789',
      barcode: '001123456789',
      kigou: 'AB',
      bangou: '12345',
      youryou: 50,
      seizounengetu: '2020/05/01',
      saishinKensaNengetu: '2024/05/01',
      jikaiKensaNengetu: '2029/05/01',
    },
  ];
  dataset.haisouYoukiSetifile = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      meisaibangou: 1,
      haisouhiduke: '2026/12/01',
      youkibangou: '00001234',
      kigou: 'AB',
      bangou: '1234',
    },
  ];
  dataset.haisouHikitori = [
    {
      id: 1,
      kaisya_code: 11,
      chiku_code: 101,
      kokyaku_code: 1001,
      eda_bangou: 0,
      meisai_no: 1,
      youki_bangou: '00001234',
      hikitori_flg: 0,
    },
  ];
  dataset.nichijiSetteiNyukin = [createNichijiSetteiNyukinRow(new Date(2026, 11, 17))];

  return dataset;
}

describe('sqliteWriter', () => {
  it('writes RELIEF.db containing all 41 VB.NET tables with expected columns and rows', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-sqlite-full-'));
    try {
      const dataset = buildFullSampleDataset();
      const result = await writeReliefSqliteDatabase(tempDir, dataset);

      expect(result.fileName).toBe(SQLITE_DB_FILENAME);
      expect(result.filePath).toBe(path.join(tempDir, 'RELIEF.db'));
      expect(result.tableCount).toBe(41);
      expect(result.totalRowCount).toBe(33);
      expect(result.byteSize).toBeGreaterThan(0);

      const db = new DatabaseSync(result.filePath, { readOnly: true });
      try {
        const tables = db
          .prepare(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name ASC",
          )
          .all() as Array<{ name: string }>;
        expect(tables.map((t) => t.name).sort()).toEqual(
          SQLITE_TABLE_SCHEMAS.map((s) => s.tableName).sort(),
        );

        const youkiCols = (db.prepare('PRAGMA table_info(master_youki_kousei)').all() as Array<{ name: string }>).map(
          (c) => c.name,
        );
        expect(youkiCols).toContain('settiyouki_honsu');
        expect(youkiCols).toContain('setti_youryou');

        const hyoujiCols = (db.prepare('PRAGMA table_info(master_hyouji)').all() as Array<{ name: string }>).map(
          (c) => c.name,
        );
        expect(hyoujiCols).toEqual(['id', 'hyouji_kubun', 'hyouji_code', 'hyouji_mei1', 'hyouji_mei2']);

        const seikyuCols = (
          db.prepare('PRAGMA table_info(master_seikyu_jisseki)').all() as Array<{ name: string }>
        ).map((c) => c.name);
        expect(seikyuCols).toContain('konkai_seikyu_kingaku');

        const konkaiCols = db.prepare('PRAGMA table_info(data_kenshin_konkai)').all();
        expect(konkaiCols).toHaveLength(40);

        const kaisyaRow = db.prepare('SELECT * FROM master_kaisya').get() as Record<string, unknown>;
        expect(kaisyaRow).toMatchObject({
          id: 1,
          kaisya_code: 11,
          kaisyamei: 'テストガス株式会社',
          ryoukinhyou_siyoukaisya: 11,
        });

        const seikyuRow = db.prepare('SELECT * FROM master_seikyu_jisseki').get() as Record<string, unknown>;
        expect(seikyuRow.konkai_seikyu_kingaku).toBe(0);

        const hyoujiRow = db.prepare('SELECT * FROM master_hyouji').get() as Record<string, unknown>;
        expect(hyoujiRow).toMatchObject({
          id: 1,
          hyouji_mei1: '担当者A',
          hyouji_mei2: 'タントウA',
        });

        const rirekiCount = db.prepare('SELECT COUNT(*) AS cnt FROM data_kensin_rireki').get() as { cnt: number };
        expect(rirekiCount.cnt).toBe(0);

        expect(db.prepare('PRAGMA table_info(master_nichiji_settei_touyu)').all()).toHaveLength(37);
        expect(db.prepare('PRAGMA table_info(data_chiketto)').all()).toHaveLength(11);
        expect(db.prepare('PRAGMA table_info(data_touyu_uriage)').all()).toHaveLength(35);
        expect(
          (db.prepare('PRAGMA table_info(master_nyukosaki)').all() as Array<{ name: string }>).map(
            (c) => c.name,
          ),
        ).toEqual(['id', 'ukeiresakicd', 'ukeiresakimei']);
        expect(
          (db.prepare('PRAGMA table_info(data_nyuko)').all() as Array<{ name: string }>).map(
            (c) => c.name,
          ),
        ).toEqual([
          'id',
          'rolinanba',
          'syouhincode',
          'hiduke',
          'meisai',
          'ukeireno',
          'ukeiresaki',
          'ukeiresu',
        ]);
        expect(
          (db.prepare('PRAGMA table_info(master_syouhin_kokyaku)').all() as Array<{ name: string }>).map(
            (c) => c.name,
          ),
        ).toEqual([
          'id',
          'kaisya_code',
          'chiku_code',
          'kokyaku_code',
          'eda_bangou',
          'syouhincode',
          'tanka1',
          'tanka2',
        ]);
        expect(
          (db.prepare('PRAGMA table_info(master_tenki)').all() as Array<{ name: string }>).map(
            (c) => c.name,
          ),
        ).toEqual(['id', 'tenkicode', 'hyoujimei']);

        const tenkiRows = db.prepare('SELECT * FROM master_tenki ORDER BY id').all() as Array<
          Record<string, unknown>
        >;
        expect(tenkiRows).toHaveLength(4);
        expect(tenkiRows[0]).toEqual({ id: 1, tenkicode: 1, hyoujimei: '晴れ' });

        const syouhinKokyakuRow = db.prepare('SELECT * FROM master_syouhin_kokyaku').get() as Record<
          string,
          unknown
        >;
        expect(syouhinKokyakuRow.tanka1).toBe(115.5);

        expect(
          (
            db.prepare('PRAGMA table_info(master_nichiji_settei_haisou)').all() as Array<{
              name: string;
            }>
          ).map((c) => c.name),
        ).toEqual(['id', 'hiduke', 'tantousya_code']);
        expect(db.prepare('PRAGMA table_info(master_haisou_yotei)').all()).toHaveLength(6);

        const youkiMasterCols = (
          db.prepare('PRAGMA table_info(haisou_youki_master)').all() as Array<{ name: string }>
        ).map((c) => c.name);
        expect(youkiMasterCols).toHaveLength(10);
        expect(youkiMasterCols).toContain('saishinKensaNengetu');
        expect(youkiMasterCols).toContain('jikaiKensaNengetu');

        expect(db.prepare('PRAGMA table_info(haisou_youki_setifile)').all()).toHaveLength(10);

        const haisouKonkaiCols = (
          db.prepare('PRAGMA table_info(haisou_konkai)').all() as Array<{ name: string }>
        ).map((c) => c.name);
        expect(haisouKonkaiCols).toHaveLength(31);
        expect(haisouKonkaiCols).toContain('konkai_haisou_hidule');

        expect(db.prepare('PRAGMA table_info(haisou_hikitori)').all()).toHaveLength(8);
        expect(db.prepare('PRAGMA table_info(haisou_torituke)').all()).toHaveLength(8);
        expect(db.prepare('PRAGMA table_info(data_haisou_rireki)').all()).toHaveLength(11);
        expect(db.prepare('PRAGMA table_info(data_haisou_torituke_rireki)').all()).toHaveLength(13);
        expect(db.prepare('PRAGMA table_info(data_haisou_hikitori_rireki)').all()).toHaveLength(13);

        expect(
          (
            db.prepare('PRAGMA table_info(master_nichiji_settei_nyukin)').all() as Array<{
              name: string;
            }>
          ).map((c) => c.name),
        ).toEqual(['id', 'hiduke', 'tantousya_code']);

        const nyukinMeisaiCols = (
          db.prepare('PRAGMA table_info(data_nyukin_meisai)').all() as Array<{ name: string }>
        ).map((c) => c.name);
        expect(nyukinMeisaiCols).toHaveLength(16);
        expect(nyukinMeisaiCols).toContain('azukarikingaku');

        const nyukinRirekiCols = (
          db.prepare('PRAGMA table_info(data_nyukin_rireki)').all() as Array<{ name: string }>
        ).map((c) => c.name);
        expect(nyukinRirekiCols).toHaveLength(15);
        expect(nyukinRirekiCols).toContain('azukarikin');
      } finally {
        db.close();
      }
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('creates all 10 kenshin tables as empty tables when kenshin arrays are empty', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-sqlite-nokenshin-'));
    try {
      const dataset = buildFullSampleDataset();
      dataset.nichijiSetteiKenshin = [];
      dataset.kenshinYotei = [];
      dataset.kenshinKonkai = [];
      dataset.kenshinLease = [];
      dataset.kenshinRyoukinhyou = [];
      dataset.kenshinKako = [];
      dataset.kensinKaisyaComment = [];
      dataset.kensinRyoukinComment = [];
      dataset.kensinUriageMeisai = [];
      dataset.kensinRireki = [];

      const result = await writeReliefSqliteDatabase(tempDir, dataset);
      expect(result.tableCount).toBe(41);
      expect(result.totalRowCount).toBe(24);

      const db = new DatabaseSync(result.filePath, { readOnly: true });
      try {
        const kenshinTables = [
          'master_nichiji_settei_kenshin',
          'master_kenshin_yotei',
          'data_kenshin_konkai',
          'master_kenshin_lease',
          'master_kenshin_ryoukinhyou',
          'master_kenshin_kako',
          'master_kensin_kaisya_comment',
          'master_kensin_ryoukin_comment',
          'master_kensin_uriage_meisai',
          'data_kensin_rireki',
        ];
        for (const table of kenshinTables) {
          const row = db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get() as { cnt: number };
          expect(row.cnt).toBe(0);
        }

        const kaisyaCount = db.prepare('SELECT COUNT(*) AS cnt FROM master_kaisya').get() as { cnt: number };
        expect(kaisyaCount.cnt).toBe(1);
      } finally {
        db.close();
      }
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('deletes existing RELIEF.db before recreating a fresh database file', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-sqlite-overwrite-'));
    try {
      const dbPath = path.join(tempDir, SQLITE_DB_FILENAME);
      const oldDb = new DatabaseSync(dbPath);
      oldDb.exec('CREATE TABLE legacy_old_table (x INTEGER); INSERT INTO legacy_old_table VALUES (999);');
      oldDb.close();

      await writeReliefSqliteDatabase(tempDir, createEmptySqliteExportDataset());

      const db = new DatabaseSync(dbPath, { readOnly: true });
      try {
        const legacy = db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'legacy_old_table'")
          .get();
        expect(legacy).toBeUndefined();

        const tables = db
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'")
          .all();
        expect(tables).toHaveLength(41);
      } finally {
        db.close();
      }
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('creates all 7 touyu tables as empty tables when touyu arrays are empty', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-sqlite-notouyu-'));
    try {
      const dataset = buildFullSampleDataset();
      dataset.nichijiSetteiTouyu = [];
      dataset.chiketto = [];
      dataset.touyuUriage = [];
      dataset.nyukosaki = [];
      dataset.nyuko = [];
      dataset.syouhinKokyaku = [];
      dataset.tenki = [];

      const result = await writeReliefSqliteDatabase(tempDir, dataset);
      expect(result.tableCount).toBe(41);
      expect(result.totalRowCount).toBe(26);

      const db = new DatabaseSync(result.filePath, { readOnly: true });
      try {
        const touyuTables = [
          'master_nichiji_settei_touyu',
          'data_chiketto',
          'data_touyu_uriage',
          'master_nyukosaki',
          'data_nyuko',
          'master_syouhin_kokyaku',
          'master_tenki',
        ];
        for (const table of touyuTables) {
          const row = db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get() as { cnt: number };
          expect(row.cnt).toBe(0);
        }

        const kaisyaCount = db.prepare('SELECT COUNT(*) AS cnt FROM master_kaisya').get() as { cnt: number };
        expect(kaisyaCount.cnt).toBe(1);
      } finally {
        db.close();
      }
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('creates all 10 haisou tables as empty tables when haisou arrays are empty', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-sqlite-nohaisou-'));
    try {
      const dataset = buildFullSampleDataset();
      dataset.nichijiSetteiHaisou = [];
      dataset.haisouYotei = [];
      dataset.haisouYoukiMaster = [];
      dataset.haisouYoukiSetifile = [];
      dataset.haisouKonkai = [];
      dataset.haisouHikitori = [];
      dataset.haisouTorituke = [];
      dataset.haisouRireki = [];
      dataset.haisouToritukeRireki = [];
      dataset.haisouHikitoriRireki = [];

      const result = await writeReliefSqliteDatabase(tempDir, dataset);
      expect(result.tableCount).toBe(41);
      expect(result.totalRowCount).toBe(28);

      const db = new DatabaseSync(result.filePath, { readOnly: true });
      try {
        const haisouTables = [
          'master_nichiji_settei_haisou',
          'master_haisou_yotei',
          'haisou_youki_master',
          'haisou_youki_setifile',
          'haisou_konkai',
          'haisou_hikitori',
          'haisou_torituke',
          'data_haisou_rireki',
          'data_haisou_torituke_rireki',
          'data_haisou_hikitori_rireki',
        ];
        for (const table of haisouTables) {
          const row = db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get() as { cnt: number };
          expect(row.cnt).toBe(0);
        }

        const kaisyaCount = db.prepare('SELECT COUNT(*) AS cnt FROM master_kaisya').get() as { cnt: number };
        expect(kaisyaCount.cnt).toBe(1);
      } finally {
        db.close();
      }
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('creates all 3 nyukin tables as empty tables when nyukin arrays are empty', async () => {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-sqlite-nonyukin-'));
    try {
      const dataset = buildFullSampleDataset();
      dataset.nichijiSetteiNyukin = [];
      dataset.nyukinMeisai = [];
      dataset.nyukinRireki = [];

      const result = await writeReliefSqliteDatabase(tempDir, dataset);
      expect(result.tableCount).toBe(41);
      expect(result.totalRowCount).toBe(32);

      const db = new DatabaseSync(result.filePath, { readOnly: true });
      try {
        const nyukinTables = [
          'master_nichiji_settei_nyukin',
          'data_nyukin_meisai',
          'data_nyukin_rireki',
        ];
        for (const table of nyukinTables) {
          const row = db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get() as { cnt: number };
          expect(row.cnt).toBe(0);
        }

        const kaisyaCount = db.prepare('SELECT COUNT(*) AS cnt FROM master_kaisya').get() as { cnt: number };
        expect(kaisyaCount.cnt).toBe(1);
      } finally {
        db.close();
      }
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
