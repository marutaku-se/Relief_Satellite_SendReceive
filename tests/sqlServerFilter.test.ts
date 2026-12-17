import { describe, expect, it } from 'vitest';
import {
  buildKenshinCutoffYmd,
  buildKenshinTargetMonthBounds,
  buildKenshinYoteiFilterClause,
  validateCustomerExportFilter,
  validateKaisyaFilter,
} from '../src/main/db/sqlServerClient';
import { DEFAULT_KENSHIN_YOTEI_OPTIONS, type CustomerExportFilter } from '../src/shared/types';

describe('validateKaisyaFilter', () => {
  it('accepts valid ranges and open-ended bounds', () => {
    expect(() =>
      validateKaisyaFilter({ codeFrom: null, codeTo: null, excludeDeleted: true }),
    ).not.toThrow();
    expect(() =>
      validateKaisyaFilter({ codeFrom: 1, codeTo: null, excludeDeleted: true }),
    ).not.toThrow();
    expect(() =>
      validateKaisyaFilter({ codeFrom: null, codeTo: 100, excludeDeleted: false }),
    ).not.toThrow();
    expect(() =>
      validateKaisyaFilter({ codeFrom: 10, codeTo: 10, excludeDeleted: true }),
    ).not.toThrow();
  });

  it('throws when codeFrom > codeTo or non-integer values are given', () => {
    expect(() =>
      validateKaisyaFilter({ codeFrom: 20, codeTo: 10, excludeDeleted: true }),
    ).toThrow();
    expect(() =>
      validateKaisyaFilter({ codeFrom: 1.5, codeTo: 10, excludeDeleted: true }),
    ).toThrow();
    expect(() =>
      validateKaisyaFilter({ codeFrom: 1, codeTo: 2.5, excludeDeleted: true }),
    ).toThrow();
  });
});

describe('buildKenshinCutoffYmd', () => {
  it('returns null when both year and month are empty, or yyyy/mm/01 string when valid', () => {
    expect(buildKenshinCutoffYmd({ year: null, month: null })).toBeNull();
    expect(buildKenshinCutoffYmd({ year: 2026, month: 3 })).toBe('2026/03/01');
    expect(buildKenshinCutoffYmd({ year: 2026, month: 12 })).toBe('2026/12/01');
  });

  it('throws on partial input or out-of-range year/month', () => {
    expect(() => buildKenshinCutoffYmd({ year: 2026, month: null })).toThrow(/両方/);
    expect(() => buildKenshinCutoffYmd({ year: null, month: 5 })).toThrow(/両方/);
    expect(() => buildKenshinCutoffYmd({ year: 2026, month: 0 })).toThrow(/1〜12/);
    expect(() => buildKenshinCutoffYmd({ year: 2026, month: 13 })).toThrow(/1〜12/);
    expect(() => buildKenshinCutoffYmd({ year: 99, month: 5 })).toThrow(/1900〜2999/);
  });
});

describe('validateCustomerExportFilter', () => {
  const baseFilter: CustomerExportFilter = {
    kaisyaCode: { from: null, to: null },
    chikuCode: { from: null, to: null },
    kokyakuCode: { from: null, to: null },
    edaBangou: { from: null, to: null },
    haisouCenter: { from: null, to: null },
    tantousyaCode: { from: null, to: null },
    kensinJyunro: { from: null, to: null },
    kenshinNengetu: { year: null, month: null },
    kensinYoteibi: { from: null, to: null },
    seikyuSimebi: { from: null, to: null },
    excludeDeleted: true,
  };

  it('accepts valid 10-field ranges including 検針予定日 0..99 and 検針年月', () => {
    expect(() =>
      validateCustomerExportFilter({
        ...baseFilter,
        kaisyaCode: { from: 1, to: 10 },
        chikuCode: { from: 1, to: null },
        kokyakuCode: { from: null, to: 9999 },
        edaBangou: { from: 0, to: 0 },
        haisouCenter: { from: 0, to: 255 },
        tantousyaCode: { from: 10, to: 20 },
        kensinJyunro: { from: '0001', to: '9999' },
        kenshinNengetu: { year: 2026, month: 12 },
        kensinYoteibi: { from: 0, to: 99 },
        seikyuSimebi: { from: 1, to: 31 },
      }),
    ).not.toThrow();
  });

  it('throws when bounds are inverted or out of allowed limits', () => {
    expect(() =>
      validateCustomerExportFilter({
        ...baseFilter,
        chikuCode: { from: 10, to: 5 },
      }),
    ).toThrow(/地区コード/);

    expect(() =>
      validateCustomerExportFilter({
        ...baseFilter,
        kensinYoteibi: { from: -1, to: 10 },
      }),
    ).toThrow(/検針予定日/);

    expect(() =>
      validateCustomerExportFilter({
        ...baseFilter,
        kensinYoteibi: { from: 0, to: 100 },
      }),
    ).toThrow(/検針予定日/);

    expect(() =>
      validateCustomerExportFilter({
        ...baseFilter,
        seikyuSimebi: { from: 20, to: 10 },
      }),
    ).toThrow(/請求締日/);

    expect(() =>
      validateCustomerExportFilter({
        ...baseFilter,
        haisouCenter: { from: 0, to: 256 },
      }),
    ).toThrow(/配送センター/);

    expect(() =>
      validateCustomerExportFilter({
        ...baseFilter,
        tantousyaCode: { from: 50, to: 10 },
      }),
    ).toThrow(/担当者コード/);
  });
});

describe('buildKenshinYoteiFilterClause', () => {
  it('defaults all 8 VB.NET output checkboxes to false', () => {
    expect(DEFAULT_KENSHIN_YOTEI_OPTIONS).toEqual({
      includeHeisen: false,
      includeDenpyo: false,
      includeHht: false,
      includeSyutyu: false,
      includeGaibu: false,
      includeIppanGas: false,
      includeKaniGas: false,
      includeJyunroUnset: false,
    });
  });

  it('includes fixed VB.NET exclusions and all 8 parameterized checkbox clauses', () => {
    const clause = buildKenshinYoteiFilterClause();
    expect(clause).toContain('k2.[供給区分] <> 21');
    expect(clause).toContain('k2.[検針区分] <> 90');
    expect(clause).toContain('k2.[LPガス取引区分] <= 1');
    expect(clause).toContain('@includeHeisen = 1 OR (k2.[開閉栓区分] < 2 OR k2.[開閉栓区分] IS NULL)');
    expect(clause).toContain('@includeDenpyo = 1 OR (k2.[検針区分] <> 1 OR k2.[検針区分] IS NULL)');
    expect(clause).toContain('@includeHht = 1 OR (k2.[検針区分] <> 2 OR k2.[検針区分] IS NULL)');
    expect(clause).toContain('@includeSyutyu = 1 OR (k2.[検針区分] <> 3 OR k2.[検針区分] IS NULL)');
    expect(clause).toContain('@includeGaibu = 1 OR (k2.[検針区分] <> 4 OR k2.[検針区分] IS NULL)');
    expect(clause).toContain('@includeIppanGas = 1 OR (k2.[簡易ガス区分] <> 90 OR k2.[簡易ガス区分] IS NULL)');
    expect(clause).toContain('@includeKaniGas = 1 OR (k2.[簡易ガス区分] <> 1 OR k2.[簡易ガス区分] IS NULL)');
    expect(clause).toContain(
      "@includeJyunroUnset = 1 OR (k2.[検針順路コード] IS NOT NULL AND LTRIM(RTRIM(k2.[検針順路コード])) <> '')",
    );
  });
});

describe('buildKenshinTargetMonthBounds and required kenshinNengetu validation', () => {
  const baseFilter: CustomerExportFilter = {
    kaisyaCode: { from: null, to: null },
    chikuCode: { from: null, to: null },
    kokyakuCode: { from: null, to: null },
    edaBangou: { from: null, to: null },
    haisouCenter: { from: null, to: null },
    tantousyaCode: { from: null, to: null },
    kensinJyunro: { from: null, to: null },
    kenshinNengetu: { year: null, month: null },
    kensinYoteibi: { from: null, to: null },
    seikyuSimebi: { from: null, to: null },
    excludeDeleted: true,
  };

  it('computes month start, month end, previous month start, and next month exclusive start', () => {
    expect(buildKenshinTargetMonthBounds({ year: 2026, month: 1 })).toEqual({
      cutoffYmd: '2026/01/01',
      monthStartYmd: '2026/01/01',
      monthEndYmd: '2026/01/31',
      uriageStartYmd: '2025/12/01',
      uriageEndExclusiveYmd: '2026/02/01',
    });

    expect(buildKenshinTargetMonthBounds({ year: 2026, month: 12 })).toEqual({
      cutoffYmd: '2026/12/01',
      monthStartYmd: '2026/12/01',
      monthEndYmd: '2026/12/31',
      uriageStartYmd: '2026/11/01',
      uriageEndExclusiveYmd: '2027/01/01',
    });

    expect(buildKenshinTargetMonthBounds({ year: 2024, month: 2 })).toEqual({
      cutoffYmd: '2024/02/01',
      monthStartYmd: '2024/02/01',
      monthEndYmd: '2024/02/29',
      uriageStartYmd: '2024/01/01',
      uriageEndExclusiveYmd: '2024/03/01',
    });
  });

  it('throws when requireKenshinNengetu is true and kenshinNengetu is blank', () => {
    expect(() =>
      validateCustomerExportFilter(baseFilter, { requireKenshinNengetu: false }),
    ).not.toThrow();

    expect(() =>
      validateCustomerExportFilter(baseFilter, { requireKenshinNengetu: true }),
    ).toThrow(/検針年月/);

    expect(() =>
      validateCustomerExportFilter(
        { ...baseFilter, kenshinNengetu: { year: 2026, month: 12 } },
        { requireKenshinNengetu: true },
      ),
    ).not.toThrow();
  });
});
