export const SQLITE_DB_FILENAME = 'RELIEF.db';

export type SqliteTableKey =
  | 'kaisya'
  | 'kokyakuKoyu'
  | 'kokyakuKihon'
  | 'kinyukikan'
  | 'nichijiSettei'
  | 'nichijiSetteiKenshin'
  | 'kenshinYotei'
  | 'kenshinKonkai'
  | 'kenshinLease'
  | 'kenshinRyoukinhyou'
  | 'kenshinKako'
  | 'kensinKaisyaComment'
  | 'kensinRyoukinComment'
  | 'kensinUriageMeisai'
  | 'kensinRireki'
  | 'kouzaFurikae'
  | 'youkiKousei'
  | 'seikyuJisseki'
  | 'kubun'
  | 'hyouji'
  | 'syouhin'
  | 'nichijiSetteiTouyu'
  | 'chiketto'
  | 'touyuUriage'
  | 'nyukosaki'
  | 'nyuko'
  | 'syouhinKokyaku'
  | 'tenki'
  | 'nichijiSetteiHaisou'
  | 'haisouYotei'
  | 'haisouYoukiMaster'
  | 'haisouYoukiSetifile'
  | 'haisouKonkai'
  | 'haisouHikitori'
  | 'haisouTorituke'
  | 'haisouRireki'
  | 'haisouToritukeRireki'
  | 'haisouHikitoriRireki'
  | 'nichijiSetteiNyukin'
  | 'nyukinMeisai'
  | 'nyukinRireki';

export interface SqliteColumnDef {
  name: string;
  type: string;
}

export interface SqliteTableSchema {
  key: SqliteTableKey;
  tableName: string;
  columns: readonly SqliteColumnDef[];
  insertColumns: readonly string[];
}

function colsWithoutId(columns: readonly SqliteColumnDef[]): string[] {
  return columns.filter((col) => col.name !== 'id').map((col) => col.name);
}

const ID_PK: SqliteColumnDef = { name: 'id', type: 'integer primary key AUTOINCREMENT' };

const KAISYA_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisyamei', type: 'varchar(50)' },
  { name: 'kaisya_code', type: 'integer' },
  { name: 'jyusyo1', type: 'varchar(50)' },
  { name: 'jyusyo2', type: 'varchar(50)' },
  { name: 'denwabangou', type: 'varchar(20)' },
  { name: 'tourokubangou', type: 'varchar(20)' },
  { name: 'ryoukinhyou_siyoukaisya', type: 'integer' },
];

const KOKYAKU_KOYU_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'kokyaku_kana', type: 'varchar(50)' },
  { name: 'kokyaku_kanji', type: 'varchar(50)' },
  { name: 'yubin_bangou1', type: 'varchar(4)' },
  { name: 'yubin_bangou2', type: 'varchar(5)' },
  { name: 'jyusyo1_kanji', type: 'varchar(50)' },
  { name: 'jyusyo2_kanji', type: 'varchar(50)' },
  { name: 'denwa1', type: 'varchar(15)' },
  { name: 'denwa2', type: 'varchar(15)' },
  { name: 'fax', type: 'varchar(15)' },
  { name: 'chizu_bangou', type: 'varchar(10)' },
  { name: 'nyukin_houhou', type: 'integer' },
  { name: 'seikyu_kubun', type: 'integer' },
  { name: 'seikyusaki_code', type: 'varchar(20)' },
  { name: 'seikyusaki_mei', type: 'varchar(50)' },
  { name: 'siharaiginkou_code', type: 'varchar(4)' },
  { name: 'siharaisiten_code', type: 'varchar(3)' },
  { name: 'urikake_zandaka', type: 'real' },
  { name: 'hikiotoshi_yotei_bi', type: 'varchar(10)' },
  { name: 'hikiotoshi_yotei_kingaku', type: 'real' },
  { name: 'hikiotoshi_yotei_kekka', type: 'real' },
  { name: 'syouhizeikubun', type: 'integer' },
  { name: 'syouhizeikubun2', type: 'integer' },
  { name: 'touyukubun', type: 'integer' },
  { name: 'mater_bangou', type: 'varchar(20)' },
  { name: 'denpyotenpukubun', type: 'integer' },
  { name: 'touyugenkinkakekubun', type: 'integer' },
  { name: 'menzeisuryou', type: 'real' },
  { name: 'ido', type: 'varchar(20)' },
  { name: 'keido', type: 'varchar(20)' },
];

const KOKYAKU_KIHON_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'kyoukyu_kubun', type: 'integer' },
  { name: 'youto_kubun', type: 'integer' },
  { name: 'sisetsu_kubun', type: 'integer' },
  { name: 'cyousatenkenhyou_bangou', type: 'integer' },
  { name: 'hoan_senta', type: 'integer' },
  { name: 'hoan_tantousya', type: 'integer' },
  { name: 'hanbaiten_kyori', type: 'integer' },
  { name: 'daikibo_insyokuten', type: 'integer' },
  { name: 'kenchiku_kubun', type: 'integer' },
  { name: 'kensin_tantousya', type: 'integer' },
  { name: 'haisousenta_kubun', type: 'integer' },
  { name: 'haisou_tantousya', type: 'integer' },
  { name: 'kensin_hiduke', type: 'varchar(10)' },
  { name: 'kensin_sisin', type: 'real' },
  { name: 'kensin_sisin2', type: 'real' },
  { name: 'kensin_sisin3', type: 'real' },
  { name: 'kensin_sisin4', type: 'real' },
  { name: 'kensin_sisin5', type: 'real' },
  { name: 'kensin_syouryou', type: 'real' },
  { name: 'kensin_hiatari', type: 'real' },
  { name: 'metakirikae_hiduke', type: 'varchar(10)' },
  { name: 'kyumeta_sisin', type: 'real' },
  { name: 'sinmeta_sisin', type: 'real' },
  { name: 'kyumeta_siyouryou', type: 'real' },
  { name: 'mater_kansan', type: 'real' },
  { name: 'haiburiddo_kubun', type: 'integer' },
  { name: 'kaiheisen_kubun', type: 'integer' },
  { name: 'kaiheisen_hiduke', type: 'varchar(10)' },
  { name: 'kaiheisen_sisin', type: 'real' },
  { name: 'ryoukin_no', type: 'integer' },
  { name: 'keiyaku_tanka1', type: 'real' },
  { name: 'kihon_ryoukin', type: 'real' },
  { name: 'kensin_jyunro', type: 'varchar(20)' },
  { name: 'haisou_jyunro', type: 'varchar(20)' },
  { name: 'kanigas_kubun', type: 'integer' },
  { name: 'syutyukanshi_kubun', type: 'integer' },
  { name: 'haisou_houshiki', type: 'integer' },
  { name: 'koukan_kubun', type: 'integer' },
  { name: 'haisou_tantousya_code', type: 'integer' },
  { name: 'haisou_oya_code', type: 'varchar(20)' },
  { name: 'haisou_kubun', type: 'integer' },
  { name: 'haisouhyou_insatsu_kubun', type: 'integer' },
  { name: 'haisou_shiji_kubun', type: 'integer' },
  { name: 'haisou_hiduke', type: 'varchar(10)' },
  { name: 'haisou_shishin', type: 'real' },
  { name: 'haisou_shiyouryou', type: 'real' },
  { name: 'haisou_1nichi_siyou', type: 'real' },
  { name: 'haisou_yoteibi', type: 'varchar(10)' },
  { name: 'haisou_yosoushishin', type: 'real' },
  { name: 'haisou_yosou_1nichi_siyou', type: 'real' },
  { name: 'gasukirebi', type: 'varchar(20)' },
  { name: 'gasukire_shishin', type: 'real' },
];

const KINYUKIKAN_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'ginkou_code', type: 'integer' },
  { name: 'siten_code', type: 'integer' },
  { name: 'kinyukikanmei', type: 'varchar(50)' },
];

const NICHIJI_SETTEI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'tantousya_code', type: 'integer' },
];

const NICHIJI_SETTEI_KENSHIN_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'tantousya_code', type: 'integer' },
  { name: 'syouhizeiritu1', type: 'real' },
  { name: 'syouhizeiritu2', type: 'real' },
  { name: 'keikoku_jyougen', type: 'real' },
  { name: 'keikoku_kagen', type: 'real' },
  { name: 'turisen_jyunbikin', type: 'integer' },
];

const KENSHIN_YOTEI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'kensin_jyunro', type: 'varchar(20)' },
];

const KENSHIN_KONKAI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'tantousya', type: 'integer' },
  { name: 'kensin_hiduke', type: 'varchar(10)' },
  { name: 'kensin_sisin', type: 'real' },
  { name: 'kensin_siyouryou', type: 'real' },
  { name: 'gasryoukin', type: 'integer' },
  { name: 'syouhizei', type: 'integer' },
  { name: 'rease_ryoukin', type: 'integer' },
  { name: 'rease_syouhizei', type: 'integer' },
  { name: 'nyukin_hiduke', type: 'varchar(10)' },
  { name: 'nyukin_kingaku', type: 'integer' },
  { name: 'nebikii_kingaku', type: 'integer' },
  { name: 'uriage_nebiki', type: 'integer' },
  ...Array.from({ length: 20 }, (_, i): SqliteColumnDef => ({
    name: `hoan_tenken${i + 1}`,
    type: 'integer',
  })),
  { name: 'mater_lamp', type: 'integer' },
  { name: 'ido', type: 'real' },
  { name: 'keido', type: 'real' },
];

const KENSHIN_LEASE_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisai_bangou', type: 'integer' },
  { name: 'syouhinmei', type: 'varchar(50)' },
  { name: 'kingaku', type: 'integer' },
  { name: 'syouhizei', type: 'integer' },
];

const KENSHIN_RYOUKINHYOU_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'shiten_code', type: 'integer' },
  { name: 'syouhin_code', type: 'varchar(8)' },
  { name: 'ryoukin_number', type: 'integer' },
  { name: 'meisai_number', type: 'integer' },
  { name: 'sikou_kaisibi', type: 'varchar(10)' },
  { name: 'sikou_syuryou', type: 'varchar(10)' },
  { name: 'kingaku_hasukubun', type: 'integer' },
  { name: 'kingaku_hasuichi', type: 'integer' },
  { name: 'syouhizei_hasukubun', type: 'integer' },
  { name: 'syouhizei_hasuiti', type: 'integer' },
  { name: 'hasu_housiki', type: 'integer' },
  { name: 'hanikeisan_flg', type: 'integer' },
  { name: 'kihon_ryoukin', type: 'real' },
  { name: 'setubi_siyouryoukin', type: 'real' },
  { name: 'nebiki_ryoukin', type: 'real' },
  { name: 'nebiki_ritu', type: 'real' },
  { name: 'siyouryou_hani_kaisi', type: 'real' },
  { name: 'siyouryou_hani_syuryou', type: 'real' },
  { name: 'tanka', type: 'real' },
  { name: 'nebiki_tanak', type: 'real' },
  { name: 'nebiki_ritu_tanka', type: 'real' },
];

const KENSHIN_KAKO_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'hiduke', type: 'text' },
  { name: 'sisin', type: 'real' },
  { name: 'siyouryou', type: 'real' },
  { name: 'ichinichi_siyouryou', type: 'real' },
];

const KENSIN_KAISYA_COMMENT_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'comment1', type: 'varchar(50)' },
  { name: 'comment2', type: 'varchar(50)' },
  { name: 'comment3', type: 'varchar(50)' },
];

const KENSIN_RYOUKIN_COMMENT_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'ryoukin_code', type: 'integer' },
  { name: 'comment1', type: 'varchar(50)' },
  { name: 'comment2', type: 'varchar(50)' },
  { name: 'comment3', type: 'varchar(50)' },
];

const KENSIN_URIAGE_MEISAI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisai_bangou', type: 'integer' },
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'syouhin_code', type: 'varchar(8)' },
  { name: 'syouhin_mei', type: 'varchar(20)' },
  { name: 'kingaku', type: 'integer' },
  { name: 'syouhizei', type: 'integer' },
  { name: 'suryou', type: 'real' },
  { name: 'syouhizeiritu', type: 'real' },
  { name: 'keigenzeiritu', type: 'integer' },
  { name: 'nyukin_kingaku', type: 'integer' },
  { name: 'seikyukoushin_hiduke', type: 'varchar(10)' },
];

const KENSIN_RIREKI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisai_bangou', type: 'integer' },
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'jikoku', type: 'varchar(5)' },
  { name: 'sisin', type: 'real' },
  { name: 'siyouryou', type: 'real' },
  { name: 'kingaku', type: 'integer' },
  { name: 'syouhizei', type: 'integer' },
  { name: 'azukarikin', type: 'integer' },
  { name: 'nyukin_nebiki', type: 'integer' },
  { name: 'uriage_nebiki', type: 'integer' },
  { name: 'oturi', type: 'integer' },
  { name: 'nyukin_kingaku', type: 'integer' },
  { name: 'insatsu_flg', type: 'integer' },
];

const KOUZA_FURIKAE_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'rireki_bangou', type: 'integer' },
  { name: 'nyukin_houhou', type: 'integer' },
  { name: 'nengetu', type: 'varchar(10)' },
  { name: 'simebi', type: 'integer' },
  { name: 'ginkou_bangou', type: 'integer' },
  { name: 'siten_bangou', type: 'integer' },
  { name: 'yokin_syubetu', type: 'integer' },
  { name: 'hikiotoshibi', type: 'varchar(10)' },
  { name: 'furikaekekkacode', type: 'integer' },
  { name: 'seikyu_kingaku', type: 'integer' },
  { name: 'nyukinsakusei_flg', type: 'integer' },
];

const YOUKI_KOUSEI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisai_bangou', type: 'integer' },
  { name: 'settiyouki_youryou', type: 'real' },
  { name: 'settiyouki_honsu', type: 'integer' },
  { name: 'setti_youryou', type: 'integer' },
  { name: 'koukanyouki_honsu1', type: 'integer' },
  { name: 'koukan_youryou1', type: 'integer' },
  { name: 'koukanyouki_honsu2', type: 'integer' },
  { name: 'koukan_youryou2', type: 'integer' },
];

const SEIKYU_JISSEKI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'seikyu_hiduke', type: 'varchar(10)' },
  { name: 'zenkai_seikyu_kingaku', type: 'integer' },
  { name: 'konkai_nyukin_kingaku', type: 'integer' },
  { name: 'konkai_seikyu_kingaku', type: 'integer' },
  { name: 'konkai_cyousei_kingaku', type: 'integer' },
  { name: 'konkai_uriage_kingaku', type: 'integer' },
  { name: 'konkai_syouhizei', type: 'integer' },
  { name: 'konkai_keiyuzei', type: 'integer' },
];

const KUBUN_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kubun1', type: 'integer' },
  { name: 'kubun2', type: 'integer' },
  { name: 'kubun_code', type: 'integer' },
  { name: 'kubunmei1', type: 'varchar(50)' },
  { name: 'kubunmei2', type: 'varchar(50)' },
  { name: 'kubunmei3', type: 'varchar(50)' },
  { name: 'kubunmei4', type: 'varchar(50)' },
];

const HYOUJI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'hyouji_kubun', type: 'integer' },
  { name: 'hyouji_code', type: 'integer' },
  { name: 'hyouji_mei1', type: 'varchar(50)' },
  { name: 'hyouji_mei2', type: 'varchar(50)' },
];

const SYOUHIN_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'syouhin_code', type: 'text' },
  { name: 'syouhin_kanji', type: 'varchar(50)' },
  { name: 'syouhin_kana', type: 'varchar(50)' },
  { name: 'syouhizeikubun', type: 'integer' },
  { name: 'syouhizeiritu', type: 'real' },
  { name: 'keigenzeiritukubun', type: 'integer' },
  { name: 'hikazei_tanka', type: 'real' },
  { name: 'tani', type: 'integer' },
];

const NICHIJI_SETTEI_TOUYU_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'jikoku', type: 'varchar(5)' },
  { name: 'souko_code', type: 'integer' },
  { name: 'tantousya_code', type: 'integer' },
  { name: 'tenkou', type: 'integer' },
  { name: 'yusou1syouhincode', type: 'varchar(8)' },
  { name: 'yusou2syouhincode', type: 'varchar(8)' },
  { name: 'zenjituzaiko1', type: 'real' },
  { name: 'zenjituzaiko2', type: 'real' },
  { name: 'ukeiregoukeikensu', type: 'integer' },
  { name: 'ukeiregoukeisuryou', type: 'real' },
  { name: 'hanbaigoukeikensu', type: 'integer' },
  { name: 'hanbaigoukeisuryou', type: 'real' },
  { name: 'rorigejizaiko1', type: 'real' },
  { name: 'rorigejizaiko2', type: 'real' },
  { name: 'zenjiturorimeta', type: 'real' },
  { name: 'toujiturorimeta', type: 'real' },
  { name: 'zenjitusoukoumeta', type: 'real' },
  { name: 'honjitusoukometa', type: 'real' },
  { name: 'turisenjyunbikin', type: 'integer' },
  { name: 'genkinuriagekingaku', type: 'integer' },
  { name: 'henkin', type: 'integer' },
  { name: 'nyukin', type: 'integer' },
  { name: 'syouhinken', type: 'integer' },
  { name: 'tanmatuno', type: 'integer' },
  { name: 'rorino', type: 'integer' },
  { name: 'tikettoa', type: 'integer' },
  { name: 'tikettoahenkyakukaisi', type: 'varchar(10)' },
  { name: 'tikettoahenkinrato', type: 'real' },
  { name: 'tikettob', type: 'integer' },
  { name: 'tikettobhenkyakukaisi', type: 'varchar(10)' },
  { name: 'tikettobhenkinrato', type: 'real' },
  { name: 'tankakirikaesuryo', type: 'real' },
  { name: 'genkinsuryotanka1', type: 'real' },
  { name: 'genkinsuryotanka2', type: 'real' },
  { name: 'genkinaridaka', type: 'integer' },
];

const CHIKETTO_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisaibangou', type: 'integer' },
  { name: 'chikettono', type: 'varchar(10)' },
  { name: 'tantoucode', type: 'integer' },
  { name: 'chikettokubun', type: 'integer' },
  { name: 'uriagesumikubun', type: 'integer' },
  { name: 'uriagehiduke', type: 'varchar(10)' },
];

const TOUYU_URIAGE_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisaibangou', type: 'integer' },
  { name: 'denpyoubangou', type: 'integer' },
  { name: 'uriagehiduke', type: 'varchar(10)' },
  { name: 'uriagejikoku', type: 'varchar(5)' },
  { name: 'uriagetantou', type: 'integer' },
  { name: 'syouhincode', type: 'varchar(10)' },
  { name: 'tanka', type: 'real' },
  { name: 'suryou', type: 'real' },
  { name: 'kingaku', type: 'integer' },
  { name: 'syouhizei', type: 'integer' },
  { name: 'syouhizeiritu', type: 'real' },
  { name: 'keigenzeiritu', type: 'integer' },
  { name: 'genkinkakekubun', type: 'integer' },
  { name: 'nyukinkingaku', type: 'integer' },
  { name: 'furikaekubun', type: 'integer' },
  { name: 'hikazeitanka', type: 'real' },
  { name: 'hikazeikingaku', type: 'integer' },
  { name: 'chikettoa', type: 'integer' },
  { name: 'chikettob', type: 'integer' },
  { name: 'henkin', type: 'integer' },
  { name: 'azukarikingaku', type: 'integer' },
  { name: 'turisen', type: 'integer' },
  { name: 'saikuru', type: 'integer' },
  { name: 'jikaiyotei', type: 'varchar(10)' },
  { name: 'ido', type: 'varchar(20)' },
  { name: 'keido', type: 'varchar(20)' },
  { name: 'syukkabasyo', type: 'integer' },
  { name: 'soushinflag', type: 'integer' },
  { name: 'soushinnichiji', type: 'varchar(15)' },
  { name: 'sakujyoflg', type: 'integer' },
];

const NYUKOSAKI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'ukeiresakicd', type: 'integer' },
  { name: 'ukeiresakimei', type: 'varchar(50)' },
];

const NYUKO_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'rolinanba', type: 'integer' },
  { name: 'syouhincode', type: 'varchar(8)' },
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'meisai', type: 'integer' },
  { name: 'ukeireno', type: 'integer' },
  { name: 'ukeiresaki', type: 'varchar(20)' },
  { name: 'ukeiresu', type: 'real' },
];

const SYOUHIN_KOKYAKU_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'syouhincode', type: 'varchar(10)' },
  { name: 'tanka1', type: 'real' },
  { name: 'tanka2', type: 'real' },
];

const TENKI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'tenkicode', type: 'integer' },
  { name: 'hyoujimei', type: 'varchar(50)' },
];

const NICHIJI_SETTEI_HAISOU_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'tantousya_code', type: 'integer' },
];

const HAISOU_YOTEI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'haisou_jyunro', type: 'varchar(20)' },
];

const HAISOU_YOUKI_MASTER_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'youkisyoyukaisya', type: 'integer' },
  { name: 'youkibangou', type: 'varchar(10)' },
  { name: 'barcode', type: 'varchar(12)' },
  { name: 'kigou', type: 'varchar(4)' },
  { name: 'bangou', type: 'varchar(5)' },
  { name: 'youryou', type: 'real' },
  { name: 'seizounengetu', type: 'varchar(10)' },
  { name: 'saishinKensaNengetu', type: 'varchar(10)' },
  { name: 'jikaiKensaNengetu', type: 'varchar(10)' },
];

const HAISOU_YOUKI_SETIFILE_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisaibangou', type: 'integer' },
  { name: 'haisouhiduke', type: 'varchar(10)' },
  { name: 'youkibangou', type: 'varchar(8)' },
  { name: 'kigou', type: 'varchar(4)' },
  { name: 'bangou', type: 'varchar(5)' },
];

const HAISOU_KONKAI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'tantou_bangou', type: 'integer' },
  { name: 'konkai_haisou_hidule', type: 'varchar(10)' },
  { name: 'konkai_haisou_sishin', type: 'real' },
  { name: 'konkai_haisou_siyouryou', type: 'real' },
  { name: 'hoan_tenken1', type: 'integer' },
  { name: 'hoan_tenken2', type: 'integer' },
  { name: 'hoan_tenken3', type: 'integer' },
  { name: 'hoan_tenken4', type: 'integer' },
  { name: 'hoan_tenken5', type: 'integer' },
  { name: 'hoan_tenken6', type: 'integer' },
  { name: 'hoan_tenken7', type: 'integer' },
  { name: 'hoan_tenken8', type: 'integer' },
  { name: 'hoan_tenken9', type: 'integer' },
  { name: 'hoan_tenken10', type: 'integer' },
  { name: 'hoan_tenken11', type: 'integer' },
  { name: 'hoan_tenken12', type: 'integer' },
  { name: 'hoan_tenken13', type: 'integer' },
  { name: 'hoan_tenken14', type: 'integer' },
  { name: 'hoan_tenken15', type: 'integer' },
  { name: 'hoan_tenken16', type: 'integer' },
  { name: 'hoan_tenken17', type: 'integer' },
  { name: 'hoan_tenken18', type: 'integer' },
  { name: 'hoan_tenken19', type: 'integer' },
  { name: 'hoan_tenken20', type: 'integer' },
  { name: 'maikon', type: 'integer' },
  { name: 'haisousumi_flg', type: 'integer' },
];

const HAISOU_HIKITORI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisai_no', type: 'integer' },
  { name: 'youki_bangou', type: 'varchar(8)' },
  { name: 'hikitori_flg', type: 'integer' },
];

const HAISOU_TORITUKE_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisai_no', type: 'integer' },
  { name: 'youki_bangou', type: 'varchar(8)' },
  { name: 'torituke_flg', type: 'integer' },
];

const HAISOU_RIREKI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisai_bangou', type: 'integer' },
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'jikoku', type: 'varchar(5)' },
  { name: 'sisin', type: 'real' },
  { name: 'siyouryou', type: 'real' },
  { name: 'insatsu_flg', type: 'integer' },
];

const HAISOU_TORITUKE_RIREKI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'haisou_rireki_id', type: 'integer' },
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisai_bangou', type: 'integer' },
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'jikoku', type: 'varchar(5)' },
  { name: 'kigou', type: 'varchar(4)' },
  { name: 'bangou', type: 'varchar(6)' },
  { name: 'youki_bangou', type: 'varchar(10)' },
  { name: 'insatsu_flg', type: 'integer' },
];

const HAISOU_HIKITORI_RIREKI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'haisou_rireki_id', type: 'integer' },
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisai_bangou', type: 'integer' },
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'jikoku', type: 'varchar(5)' },
  { name: 'kigou', type: 'varchar(4)' },
  { name: 'bangou', type: 'varchar(6)' },
  { name: 'youki_bangou', type: 'varchar(10)' },
  { name: 'insatsu_flg', type: 'integer' },
];

const NICHIJI_SETTEI_NYUKIN_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'hiduke', type: 'varchar(10)' },
  { name: 'tantousya_code', type: 'integer' },
];

const NYUKIN_MEISAI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'meisaibangou', type: 'integer' },
  { name: 'denpyoubangou', type: 'integer' },
  { name: 'nyukinhiduke', type: 'varchar(10)' },
  { name: 'nyukinjikoku', type: 'varchar(5)' },
  { name: 'nyukintantou', type: 'integer' },
  { name: 'nyukinkingaku', type: 'integer' },
  { name: 'nyukinsyubetu', type: 'integer' },
  { name: 'azukarikingaku', type: 'integer' },
  { name: 'tsurisen', type: 'integer' },
  { name: 'ido', type: 'varchar(20)' },
  { name: 'keido', type: 'varchar(20)' },
];

const NYUKIN_RIREKI_COLUMNS: readonly SqliteColumnDef[] = [
  ID_PK,
  { name: 'kaisya_code', type: 'integer' },
  { name: 'chiku_code', type: 'integer' },
  { name: 'kokyaku_code', type: 'integer' },
  { name: 'eda_bangou', type: 'integer' },
  { name: 'nyukinhiduke', type: 'varchar(10)' },
  { name: 'nyukinjikoku', type: 'varchar(5)' },
  { name: 'nyukintantou', type: 'integer' },
  { name: 'nyukinkingaku', type: 'integer' },
  { name: 'nyukinsyubetu', type: 'integer' },
  { name: 'azukarikin', type: 'integer' },
  { name: 'tsurisen', type: 'integer' },
  { name: 'ido', type: 'varchar(20)' },
  { name: 'keido', type: 'varchar(20)' },
  { name: 'insatsu_flg', type: 'integer' },
];

/**
 * VB.NET ClassModel_* および Excel レイアウト準拠の全41テーブル SQLite スキーマ定義。
 */
export const SQLITE_TABLE_SCHEMAS: readonly SqliteTableSchema[] = [
  {
    key: 'kaisya',
    tableName: 'master_kaisya',
    columns: KAISYA_COLUMNS,
    // ClassModel_master_kaisya.strFieldsName と同一順序（kaisya_code が先頭）
    insertColumns: [
      'kaisya_code',
      'kaisyamei',
      'jyusyo1',
      'jyusyo2',
      'denwabangou',
      'tourokubangou',
      'ryoukinhyou_siyoukaisya',
    ],
  },
  {
    key: 'kokyakuKoyu',
    tableName: 'master_kokyaku_koyu',
    columns: KOKYAKU_KOYU_COLUMNS,
    insertColumns: colsWithoutId(KOKYAKU_KOYU_COLUMNS),
  },
  {
    key: 'kokyakuKihon',
    tableName: 'master_kokyaku_kihon',
    columns: KOKYAKU_KIHON_COLUMNS,
    insertColumns: colsWithoutId(KOKYAKU_KIHON_COLUMNS),
  },
  {
    key: 'kinyukikan',
    tableName: 'master_kinyukikan',
    columns: KINYUKIKAN_COLUMNS,
    insertColumns: colsWithoutId(KINYUKIKAN_COLUMNS),
  },
  {
    key: 'nichijiSettei',
    tableName: 'master_nichiji_settei',
    columns: NICHIJI_SETTEI_COLUMNS,
    insertColumns: colsWithoutId(NICHIJI_SETTEI_COLUMNS),
  },
  {
    key: 'nichijiSetteiKenshin',
    tableName: 'master_nichiji_settei_kenshin',
    columns: NICHIJI_SETTEI_KENSHIN_COLUMNS,
    insertColumns: colsWithoutId(NICHIJI_SETTEI_KENSHIN_COLUMNS),
  },
  {
    key: 'kenshinYotei',
    tableName: 'master_kenshin_yotei',
    columns: KENSHIN_YOTEI_COLUMNS,
    insertColumns: colsWithoutId(KENSHIN_YOTEI_COLUMNS),
  },
  {
    key: 'kenshinKonkai',
    tableName: 'data_kenshin_konkai',
    columns: KENSHIN_KONKAI_COLUMNS,
    insertColumns: colsWithoutId(KENSHIN_KONKAI_COLUMNS),
  },
  {
    key: 'kenshinLease',
    tableName: 'master_kenshin_lease',
    columns: KENSHIN_LEASE_COLUMNS,
    insertColumns: colsWithoutId(KENSHIN_LEASE_COLUMNS),
  },
  {
    key: 'kenshinRyoukinhyou',
    tableName: 'master_kenshin_ryoukinhyou',
    columns: KENSHIN_RYOUKINHYOU_COLUMNS,
    insertColumns: colsWithoutId(KENSHIN_RYOUKINHYOU_COLUMNS),
  },
  {
    key: 'kenshinKako',
    tableName: 'master_kenshin_kako',
    columns: KENSHIN_KAKO_COLUMNS,
    insertColumns: colsWithoutId(KENSHIN_KAKO_COLUMNS),
  },
  {
    key: 'kensinKaisyaComment',
    tableName: 'master_kensin_kaisya_comment',
    columns: KENSIN_KAISYA_COMMENT_COLUMNS,
    insertColumns: colsWithoutId(KENSIN_KAISYA_COMMENT_COLUMNS),
  },
  {
    key: 'kensinRyoukinComment',
    tableName: 'master_kensin_ryoukin_comment',
    columns: KENSIN_RYOUKIN_COMMENT_COLUMNS,
    insertColumns: colsWithoutId(KENSIN_RYOUKIN_COMMENT_COLUMNS),
  },
  {
    key: 'kensinUriageMeisai',
    tableName: 'master_kensin_uriage_meisai',
    columns: KENSIN_URIAGE_MEISAI_COLUMNS,
    insertColumns: colsWithoutId(KENSIN_URIAGE_MEISAI_COLUMNS),
  },
  {
    key: 'kensinRireki',
    tableName: 'data_kensin_rireki',
    columns: KENSIN_RIREKI_COLUMNS,
    insertColumns: colsWithoutId(KENSIN_RIREKI_COLUMNS),
  },
  {
    key: 'kouzaFurikae',
    tableName: 'master_kouza_furikae',
    columns: KOUZA_FURIKAE_COLUMNS,
    insertColumns: colsWithoutId(KOUZA_FURIKAE_COLUMNS),
  },
  {
    key: 'youkiKousei',
    tableName: 'master_youki_kousei',
    columns: YOUKI_KOUSEI_COLUMNS,
    insertColumns: colsWithoutId(YOUKI_KOUSEI_COLUMNS),
  },
  {
    key: 'seikyuJisseki',
    tableName: 'master_seikyu_jisseki',
    columns: SEIKYU_JISSEKI_COLUMNS,
    insertColumns: colsWithoutId(SEIKYU_JISSEKI_COLUMNS),
  },
  {
    key: 'kubun',
    tableName: 'master_kubun',
    columns: KUBUN_COLUMNS,
    insertColumns: colsWithoutId(KUBUN_COLUMNS),
  },
  {
    key: 'hyouji',
    tableName: 'master_hyouji',
    columns: HYOUJI_COLUMNS,
    insertColumns: colsWithoutId(HYOUJI_COLUMNS),
  },
  {
    key: 'syouhin',
    tableName: 'master_syouhin',
    columns: SYOUHIN_COLUMNS,
    insertColumns: colsWithoutId(SYOUHIN_COLUMNS),
  },
  {
    key: 'nichijiSetteiTouyu',
    tableName: 'master_nichiji_settei_touyu',
    columns: NICHIJI_SETTEI_TOUYU_COLUMNS,
    insertColumns: colsWithoutId(NICHIJI_SETTEI_TOUYU_COLUMNS),
  },
  {
    key: 'chiketto',
    tableName: 'data_chiketto',
    columns: CHIKETTO_COLUMNS,
    insertColumns: colsWithoutId(CHIKETTO_COLUMNS),
  },
  {
    key: 'touyuUriage',
    tableName: 'data_touyu_uriage',
    columns: TOUYU_URIAGE_COLUMNS,
    insertColumns: colsWithoutId(TOUYU_URIAGE_COLUMNS),
  },
  {
    key: 'nyukosaki',
    tableName: 'master_nyukosaki',
    columns: NYUKOSAKI_COLUMNS,
    insertColumns: colsWithoutId(NYUKOSAKI_COLUMNS),
  },
  {
    key: 'nyuko',
    tableName: 'data_nyuko',
    columns: NYUKO_COLUMNS,
    insertColumns: colsWithoutId(NYUKO_COLUMNS),
  },
  {
    key: 'syouhinKokyaku',
    tableName: 'master_syouhin_kokyaku',
    columns: SYOUHIN_KOKYAKU_COLUMNS,
    insertColumns: colsWithoutId(SYOUHIN_KOKYAKU_COLUMNS),
  },
  {
    key: 'tenki',
    tableName: 'master_tenki',
    columns: TENKI_COLUMNS,
    insertColumns: colsWithoutId(TENKI_COLUMNS),
  },
  {
    key: 'nichijiSetteiHaisou',
    tableName: 'master_nichiji_settei_haisou',
    columns: NICHIJI_SETTEI_HAISOU_COLUMNS,
    insertColumns: colsWithoutId(NICHIJI_SETTEI_HAISOU_COLUMNS),
  },
  {
    key: 'haisouYotei',
    tableName: 'master_haisou_yotei',
    columns: HAISOU_YOTEI_COLUMNS,
    insertColumns: colsWithoutId(HAISOU_YOTEI_COLUMNS),
  },
  {
    key: 'haisouYoukiMaster',
    tableName: 'haisou_youki_master',
    columns: HAISOU_YOUKI_MASTER_COLUMNS,
    insertColumns: colsWithoutId(HAISOU_YOUKI_MASTER_COLUMNS),
  },
  {
    key: 'haisouYoukiSetifile',
    tableName: 'haisou_youki_setifile',
    columns: HAISOU_YOUKI_SETIFILE_COLUMNS,
    insertColumns: colsWithoutId(HAISOU_YOUKI_SETIFILE_COLUMNS),
  },
  {
    key: 'haisouKonkai',
    tableName: 'haisou_konkai',
    columns: HAISOU_KONKAI_COLUMNS,
    insertColumns: colsWithoutId(HAISOU_KONKAI_COLUMNS),
  },
  {
    key: 'haisouHikitori',
    tableName: 'haisou_hikitori',
    columns: HAISOU_HIKITORI_COLUMNS,
    insertColumns: colsWithoutId(HAISOU_HIKITORI_COLUMNS),
  },
  {
    key: 'haisouTorituke',
    tableName: 'haisou_torituke',
    columns: HAISOU_TORITUKE_COLUMNS,
    insertColumns: colsWithoutId(HAISOU_TORITUKE_COLUMNS),
  },
  {
    key: 'haisouRireki',
    tableName: 'data_haisou_rireki',
    columns: HAISOU_RIREKI_COLUMNS,
    insertColumns: colsWithoutId(HAISOU_RIREKI_COLUMNS),
  },
  {
    key: 'haisouToritukeRireki',
    tableName: 'data_haisou_torituke_rireki',
    columns: HAISOU_TORITUKE_RIREKI_COLUMNS,
    insertColumns: colsWithoutId(HAISOU_TORITUKE_RIREKI_COLUMNS),
  },
  {
    key: 'haisouHikitoriRireki',
    tableName: 'data_haisou_hikitori_rireki',
    columns: HAISOU_HIKITORI_RIREKI_COLUMNS,
    insertColumns: colsWithoutId(HAISOU_HIKITORI_RIREKI_COLUMNS),
  },
  {
    key: 'nichijiSetteiNyukin',
    tableName: 'master_nichiji_settei_nyukin',
    columns: NICHIJI_SETTEI_NYUKIN_COLUMNS,
    insertColumns: colsWithoutId(NICHIJI_SETTEI_NYUKIN_COLUMNS),
  },
  {
    key: 'nyukinMeisai',
    tableName: 'data_nyukin_meisai',
    columns: NYUKIN_MEISAI_COLUMNS,
    insertColumns: colsWithoutId(NYUKIN_MEISAI_COLUMNS),
  },
  {
    key: 'nyukinRireki',
    tableName: 'data_nyukin_rireki',
    columns: NYUKIN_RIREKI_COLUMNS,
    insertColumns: colsWithoutId(NYUKIN_RIREKI_COLUMNS),
  },
];

export function buildCreateTableSql(schema: SqliteTableSchema): string {
  const columnDefs = schema.columns.map((col) => `${col.name} ${col.type}`).join(', ');
  return `CREATE TABLE ${schema.tableName} (${columnDefs})`;
}

export function buildInsertSql(schema: SqliteTableSchema): string {
  const cols = schema.insertColumns.join(', ');
  const placeholders = schema.insertColumns.map(() => '?').join(', ');
  return `INSERT INTO ${schema.tableName} (${cols}) VALUES (${placeholders})`;
}
