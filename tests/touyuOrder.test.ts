import { describe, expect, it } from 'vitest';
import {
  calculateOrderTotalLiters,
  escapeSqlLikePattern,
  formatFuelMethodLabel,
  formatLocalDateParts,
  formatOrderNumber,
  summarizeTouyuOrders,
} from '../src/shared/touyuOrder';
import type { TouyuOrderRecord } from '../src/shared/types';

function makeOrder(overrides: Partial<TouyuOrderRecord> = {}): TouyuOrderRecord {
  return {
    id: 1,
    orderNumber: '12-20261217-001',
    kaisyaCode: 12,
    chikuCode: 1,
    kokyakuCode: 1001,
    edaBangou: 0,
    receivedAt: '2026-12-17 09:15',
    orderDate: '2026-12-17',
    seq: 1,
    channel: '電話',
    customerName: '山田 太郎',
    customerKana: 'ヤマダ タロウ',
    phone: '090-1234-5678',
    address: '宮城県気仙沼市魚市場前1-1',
    area: '沿岸エリア',
    fuelMethod: 'home_full',
    estimatedLiters: 150,
    specifiedLiters: null,
    polyCanSizeL: null,
    polyCanCount: null,
    totalLiters: 150,
    preferredDate: '本日',
    preferredTimeSlot: '午前 (09:00-12:00)',
    memo: '',
    status: '受付済',
    assignedTruck: '',
    ...overrides,
  };
}

describe('touyuOrder helpers', () => {
  it('formats order number from company code, date ymd, and sequence', () => {
    expect(formatOrderNumber(12, '20261217', 1)).toBe('12-20261217-001');
    expect(formatOrderNumber(0, '20261217', 25)).toBe('00-20261217-025');
    expect(formatOrderNumber(105, '20261217', 1000)).toBe('105-20261217-1000');
  });

  it('calculates total liters for all three fuel methods', () => {
    expect(
      calculateOrderTotalLiters({ fuelMethod: 'home_full', estimatedLiters: 150.25 }),
    ).toBe(150.3);
    expect(
      calculateOrderTotalLiters({ fuelMethod: 'home_liter', specifiedLiters: 80 }),
    ).toBe(80);
    expect(
      calculateOrderTotalLiters({ fuelMethod: 'poly', polyCanSizeL: 18, polyCanCount: 2 }),
    ).toBe(36);
    expect(
      calculateOrderTotalLiters({ fuelMethod: 'poly', polyCanSizeL: 20, polyCanCount: 3 }),
    ).toBe(60);
    expect(
      calculateOrderTotalLiters({ fuelMethod: 'home_full', estimatedLiters: 0 }),
    ).toBe(0);
    expect(
      calculateOrderTotalLiters({ fuelMethod: 'poly', polyCanSizeL: 18, polyCanCount: -1 }),
    ).toBe(0);
  });

  it('formats fuel method labels', () => {
    expect(formatFuelMethodLabel({ fuelMethod: 'home_full' })).toBe('ホームタンク (満タン)');
    expect(formatFuelMethodLabel({ fuelMethod: 'home_liter' })).toBe(
      'ホームタンク (リットル指定)',
    );
    expect(
      formatFuelMethodLabel({ fuelMethod: 'poly', polyCanSizeL: 18, polyCanCount: 2 }),
    ).toBe('ポリタンク 18L × 2缶');
  });

  it('summarizes KPI totals for orders', () => {
    const kpi = summarizeTouyuOrders([
      makeOrder({ id: 1, status: '受付済', totalLiters: 300 }),
      makeOrder({ id: 2, status: '配達中', totalLiters: 36 }),
      makeOrder({ id: 3, status: '完了', totalLiters: 180.5 }),
      makeOrder({ id: 4, status: '受付済', totalLiters: 100 }),
    ]);

    expect(kpi).toEqual({
      totalCount: 4,
      unassignedCount: 2,
      deliveringCount: 1,
      totalLiters: 616.5,
    });
  });

  it('escapes SQL LIKE wildcard characters safely', () => {
    expect(escapeSqlLikePattern('100%_test[a]\\b')).toBe('100\\%\\_test\\[a\\]\\\\b');
  });

  it('formats local date parts without UTC day shift', () => {
    const date = new Date(2026, 11, 17, 0, 5, 0);
    expect(formatLocalDateParts(date)).toEqual({
      ymd: '20261217',
      isoDate: '2026-12-17',
    });
  });
});
