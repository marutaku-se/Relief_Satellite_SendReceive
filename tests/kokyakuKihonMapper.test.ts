import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  MASTER_KOKYAKU_KIHON_CSV_FILENAME,
  type SqlServerKokyakuKihonRecord,
  mapSqlRecordToKokyakuKihon,
  toKokyakuKihonCsvCells,
} from '../src/main/export/kokyakuKihonMapper';

function createNullSqlRecord(
  overrides: Partial<SqlServerKokyakuKihonRecord> = {},
): SqlServerKokyakuKihonRecord {
  return {
    kaisya_code: null,
    chiku_code: null,
    kokyaku_code: null,
    eda_bangou: null,
    kyoukyu_kubun: null,
    youto_kubun: null,
    sisetsu_kubun: null,
    cyousatenkenhyou_bangou: null,
    hoan_senta: null,
    hoan_tantousya: null,
    hanbaiten_kyori: null,
    daikibo_insyokuten: null,
    kenchiku_kubun: null,
    kensin_tantousya: null,
    haisousenta_kubun: null,
    haisou_tantousya: null,
    kensin_hiduke: null,
    kensin_sisin: null,
    kensin_sisin2: null,
    kensin_sisin3: null,
    kensin_sisin4: null,
    kensin_sisin5: null,
    kensin_syouryou: null,
    kensin_hiatari: null,
    metakirikae_hiduke: null,
    kyumeta_sisin: null,
    sinmeta_sisin: null,
    kyumeta_siyouryou: null,
    mater_kansan: null,
    haiburiddo_kubun: null,
    kaiheisen_kubun: null,
    kaiheisen_hiduke: null,
    kaiheisen_sisin: null,
    ryoukin_no: null,
    keiyaku_tanka1: null,
    kihon_ryoukin: null,
    kensin_jyunro: null,
    haisou_jyunro: null,
    kanigas_kubun: null,
    syutyukanshi_kubun: null,
    haisou_houshiki: null,
    koukan_kubun: null,
    haisou_tantousya_code: null,
    haisou_oya_code: null,
    haisou_kubun: null,
    haisouhyou_insatsu_kubun: null,
    haisou_shiji_kubun: null,
    haisou_hiduke: null,
    haisou_shishin: null,
    haisou_shiyouryou: null,
    haisou_1nichi_siyou: null,
    haisou_yoteibi: null,
    haisou_yosoushishin: null,
    haisou_yosou_1nichi_siyou: null,
    gasukirebi: null,
    gasukire_shishin: null,
    ...overrides,
  };
}

describe('kokyakuKihonMapper', () => {
  it('maps SQL Server TA-顧客マスタ02(基本) record to 57-column master_kokyaku_kihon row preserving decimals and dates', () => {
    const mapped = mapSqlRecordToKokyakuKihon(
      {
        kaisya_code: 1,
        chiku_code: 2,
        kokyaku_code: 1005,
        eda_bangou: 0,
        kyoukyu_kubun: 1,
        youto_kubun: 2,
        sisetsu_kubun: 3,
        cyousatenkenhyou_bangou: 4,
        hoan_senta: 5,
        hoan_tantousya: 101,
        hanbaiten_kyori: 12,
        daikibo_insyokuten: 0,
        kenchiku_kubun: 1,
        kensin_tantousya: 102,
        haisousenta_kubun: 6,
        haisou_tantousya: 103,
        kensin_hiduke: '2026/03/15',
        kensin_sisin: 123.4,
        kensin_sisin2: 12.5,
        kensin_sisin3: 0,
        kensin_sisin4: 1.25,
        kensin_sisin5: 2.5,
        kensin_syouryou: 18.7,
        kensin_hiatari: 0.62,
        metakirikae_hiduke: '2025/11/01',
        kyumeta_sisin: 999.9,
        sinmeta_sisin: 0.1,
        kyumeta_siyouryou: 45.2,
        mater_kansan: 1.05,
        haiburiddo_kubun: 1,
        kaiheisen_kubun: 0,
        kaiheisen_hiduke: '2024/04/01',
        kaiheisen_sisin: 10.5,
        ryoukin_no: 7,
        keiyaku_tanka1: 540.5,
        kihon_ryoukin: 1800,
        kensin_jyunro: '0010',
        haisou_jyunro: 'H-020',
        kanigas_kubun: 0,
        syutyukanshi_kubun: 1,
        haisou_houshiki: 2,
        koukan_kubun: 3,
        haisou_tantousya_code: 103,
        haisou_oya_code: 'OYA-01',
        haisou_kubun: 1,
        haisouhyou_insatsu_kubun: 2,
        haisou_shiji_kubun: 4,
        haisou_hiduke: '2026/03/10',
        haisou_shishin: 210.8,
        haisou_shiyouryou: 32.1,
        haisou_1nichi_siyou: 1.15,
        haisou_yoteibi: '2026/04/05',
        haisou_yosoushishin: 245.6,
        haisou_yosou_1nichi_siyou: 1.2,
        gasukirebi: '2026/04/20',
        gasukire_shishin: 260.4,
      },
      0,
    );

    expect(MASTER_KOKYAKU_KIHON_CSV_FILENAME).toBe('master_kokyaku_kihon.csv');
    const cells = toKokyakuKihonCsvCells(mapped);
    expect(cells).toHaveLength(57);
    expect(cells).toEqual([
      '1', // 1. id
      '1', // 2. kaisya_code
      '2', // 3. chiku_code
      '1005', // 4. kokyaku_code
      '0', // 5. eda_bangou
      '1', // 6. kyoukyu_kubun
      '2', // 7. youto_kubun
      '3', // 8. sisetsu_kubun
      '4', // 9. cyousatenkenhyou_bangou
      '5', // 10. hoan_senta
      '101', // 11. hoan_tantousya
      '12', // 12. hanbaiten_kyori
      '0', // 13. daikibo_insyokuten
      '1', // 14. kenchiku_kubun
      '102', // 15. kensin_tantousya
      '6', // 16. haisousenta_kubun
      '103', // 17. haisou_tantousya
      '2026/03/15', // 18. kensin_hiduke
      '123.4', // 19. kensin_sisin
      '12.5', // 20. kensin_sisin2
      '0', // 21. kensin_sisin3
      '1.25', // 22. kensin_sisin4
      '2.5', // 23. kensin_sisin5
      '18.7', // 24. kensin_syouryou
      '0.62', // 25. kensin_hiatari
      '2025/11/01', // 26. metakirikae_hiduke
      '999.9', // 27. kyumeta_sisin
      '0.1', // 28. sinmeta_sisin
      '45.2', // 29. kyumeta_siyouryou
      '1.05', // 30. mater_kansan
      '1', // 31. haiburiddo_kubun
      '0', // 32. kaiheisen_kubun
      '2024/04/01', // 33. kaiheisen_hiduke
      '10.5', // 34. kaiheisen_sisin
      '7', // 35. ryoukin_no
      '540.5', // 36. keiyaku_tanka1
      '1800', // 37. kihon_ryoukin
      '0010', // 38. kensin_jyunro
      'H-020', // 39. haisou_jyunro
      '0', // 40. kanigas_kubun
      '1', // 41. syutyukanshi_kubun
      '2', // 42. haisou_houshiki
      '3', // 43. koukan_kubun
      '103', // 44. haisou_tantousya_code
      'OYA-01', // 45. haisou_oya_code
      '1', // 46. haisou_kubun
      '2', // 47. haisouhyou_insatsu_kubun
      '4', // 48. haisou_shiji_kubun
      '2026/03/10', // 49. haisou_hiduke
      '210.8', // 50. haisou_shishin
      '32.1', // 51. haisou_shiyouryou
      '1.15', // 52. haisou_1nichi_siyou
      '2026/04/05', // 53. haisou_yoteibi
      '245.6', // 54. haisou_yosoushishin
      '1.2', // 55. haisou_yosou_1nichi_siyou
      '2026/04/20', // 56. gasukirebi
      '260.4', // 57. gasukire_shishin
    ]);
  });

  it('outputs "" for null text/dates, "0" for null numbers, and writes headerless UTF-8 BOM CRLF CSV', async () => {
    const row1 = mapSqlRecordToKokyakuKihon(
      createNullSqlRecord({
        kaisya_code: null,
        chiku_code: undefined,
        kokyaku_code: 10,
        eda_bangou: null,
        kensin_hiduke: null,
        kensin_sisin: null,
        keiyaku_tanka1: undefined,
        kihon_ryoukin: null,
        kensin_jyunro: null,
        haisou_jyunro: 'A,01',
        haisou_oya_code: null,
      }),
      0,
    );
    const row2 = mapSqlRecordToKokyakuKihon(
      createNullSqlRecord({
        kaisya_code: 1,
        chiku_code: 2,
        kokyaku_code: 20,
        eda_bangou: 1,
        kensin_hiduke: '2026/03/31',
        kensin_sisin: 50.25,
      }),
      1,
    );

    const cells1 = toKokyakuKihonCsvCells(row1);
    const cells2 = toKokyakuKihonCsvCells(row2);
    expect(cells1).toHaveLength(57);
    expect(cells1[0]).toBe('1');
    expect(cells1[1]).toBe('0');
    expect(cells1[3]).toBe('10');
    expect(cells1[17]).toBe(''); // kensin_hiduke
    expect(cells1[18]).toBe('0'); // kensin_sisin
    expect(cells1[35]).toBe('0'); // keiyaku_tanka1
    expect(cells1[36]).toBe('0'); // kihon_ryoukin
    expect(cells1[37]).toBe(''); // kensin_jyunro
    expect(cells1[38]).toBe('A,01'); // haisou_jyunro
    expect(cells1[44]).toBe(''); // haisou_oya_code
    expect(cells2[0]).toBe('2');
    expect(cells2[17]).toBe('2026/03/31');
    expect(cells2[18]).toBe('50.25');

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-kihon-'));
    try {
      const outputPath = path.join(tempDir, MASTER_KOKYAKU_KIHON_CSV_FILENAME);
      await writeUtf8BomCsvFile(outputPath, [cells1, cells2]);

      const rawBuffer = await fs.readFile(outputPath);
      expect(rawBuffer[0]).toBe(0xef);
      expect(rawBuffer[1]).toBe(0xbb);
      expect(rawBuffer[2]).toBe(0xbf);

      const content = rawBuffer.subarray(3).toString('utf8');
      expect(content.endsWith('\r\n')).toBe(true);
      const lines = content.slice(0, -2).split('\r\n');
      expect(lines).toHaveLength(2);
      expect(lines[0]).toContain('"A,01"');
      expect(lines[0].startsWith('1,0,0,10,0,')).toBe(true);
      expect(lines[1].startsWith('2,1,2,20,1,')).toBe(true);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
