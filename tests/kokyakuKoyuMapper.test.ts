import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { writeUtf8BomCsvFile } from '../src/main/export/csvWriter';
import {
  mapSqlRecordToKokyakuKoyu,
  toKokyakuKoyuCsvCells,
} from '../src/main/export/kokyakuKoyuMapper';

describe('kokyakuKoyuMapper', () => {
  it('maps SQL Server TA-顧客マスタ01(固有) record to 34-column master_kokyaku_koyu row', () => {
    const mapped = mapSqlRecordToKokyakuKoyu(
      {
        kaisya_code: 1,
        chiku_code: 2,
        kokyaku_code: 1005,
        eda_bangou: 0,
        kokyaku_kana: 'ﾔﾏﾀﾞ ﾀﾛｳ',
        kokyaku_kanji: '山田 太郎',
        yubin_bangou1: '100',
        yubin_bangou2: '0001',
        jyusyo1_kanji: '東京都千代田区',
        jyusyo2_kanji: '千代田1-1',
        denwa1: '03-1111-2222',
        denwa2: '090-3333-4444',
        fax: '03-1111-2223',
        chizu_bangou: 'M-12',
        nyukin_houhou: 3,
        seikyu_kubun: 1,
        seikyusaki_code: 'S-100',
        syouhizeikubun: 2,
        syouhizeikubun2: 4,
      },
      0,
    );

    const cells = toKokyakuKoyuCsvCells(mapped);
    expect(cells).toHaveLength(34);
    expect(cells).toEqual([
      '1', // 1. id
      '1', // 2. kaisya_code
      '2', // 3. chiku_code
      '1005', // 4. kokyaku_code
      '0', // 5. eda_bangou
      'ﾔﾏﾀﾞ ﾀﾛｳ', // 6. kokyaku_kana
      '山田 太郎', // 7. kokyaku_kanji
      '100', // 8. yubin_bangou1
      '0001', // 9. yubin_bangou2
      '東京都千代田区', // 10. jyusyo1_kanji
      '千代田1-1', // 11. jyusyo2_kanji
      '03-1111-2222', // 12. denwa1
      '090-3333-4444', // 13. denwa2
      '03-1111-2223', // 14. fax
      'M-12', // 15. chizu_bangou
      '3', // 16. nyukin_houhou
      '1', // 17. seikyu_kubun ([請求先区分])
      'S-100', // 18. seikyusaki_code
      '', // 19. seikyusaki_mei
      '', // 20. siharaiginkou_code
      '', // 21. siharaisiten_code
      '0', // 22. urikake_zandaka
      '', // 23. hikiotoshi_yotei_bi
      '0', // 24. hikiotoshi_yotei_kingaku
      '0', // 25. hikiotoshi_yotei_kekka
      '2', // 26. syouhizeikubun
      '4', // 27. syouhizeikubun2
      '0', // 28. touyukubun
      '', // 29. mater_bangou
      '0', // 30. denpyotenpukubun
      '0', // 31. touyugenkinkakekubun
      '0', // 32. menzeisuryou
      '', // 33. ido
      '', // 34. keido
    ]);
  });

  it('outputs "" for null strings, "0" for null numbers, and sequential id across rows', async () => {
    const row1 = mapSqlRecordToKokyakuKoyu(
      {
        kaisya_code: null,
        chiku_code: undefined,
        kokyaku_code: 10,
        eda_bangou: null,
        kokyaku_kana: null,
        kokyaku_kanji: 'テスト,顧客',
        yubin_bangou1: null,
        yubin_bangou2: null,
        jyusyo1_kanji: null,
        jyusyo2_kanji: null,
        denwa1: null,
        denwa2: null,
        fax: null,
        chizu_bangou: null,
        nyukin_houhou: null,
        seikyu_kubun: undefined,
        seikyusaki_code: null,
        syouhizeikubun: null,
        syouhizeikubun2: undefined,
      },
      0,
    );
    const row2 = mapSqlRecordToKokyakuKoyu(
      {
        kaisya_code: 1,
        chiku_code: 1,
        kokyaku_code: 20,
        eda_bangou: 1,
        kokyaku_kana: null,
        kokyaku_kanji: '顧客2',
        yubin_bangou1: null,
        yubin_bangou2: null,
        jyusyo1_kanji: null,
        jyusyo2_kanji: null,
        denwa1: null,
        denwa2: null,
        fax: null,
        chizu_bangou: null,
        nyukin_houhou: 0,
        seikyu_kubun: 0,
        seikyusaki_code: null,
        syouhizeikubun: 1,
        syouhizeikubun2: 1,
      },
      1,
    );

    const cells1 = toKokyakuKoyuCsvCells(row1);
    expect(cells1).toEqual([
      '1',
      '0',
      '0',
      '10',
      '0',
      '',
      'テスト,顧客',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '',
      '0',
      '0',
      '',
      '',
      '',
      '',
      '0',
      '',
      '0',
      '0',
      '0',
      '0',
      '0',
      '',
      '0',
      '0',
      '0',
      '',
      '',
    ]);
    expect(toKokyakuKoyuCsvCells(row2)[0]).toBe('2');

    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'reliefa-kokyaku-csv-'));
    try {
      const targetPath = path.join(tempDir, 'master_kokyaku_koyu.csv');
      await writeUtf8BomCsvFile(targetPath, [cells1, toKokyakuKoyuCsvCells(row2)]);
      const buf = await fs.readFile(targetPath);

      expect(buf[0]).toBe(0xef);
      expect(buf[1]).toBe(0xbb);
      expect(buf[2]).toBe(0xbf);
      const text = buf.subarray(3).toString('utf8');
      const lines = text.split('\r\n');
      expect(lines).toHaveLength(3); // 2データ行 + 末尾CRLF
      expect(lines[0].startsWith('1,0,0,10,0,,"テスト,顧客",')).toBe(true);
      expect(lines[1].startsWith('2,1,1,20,1,,顧客2,')).toBe(true);
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });
});
