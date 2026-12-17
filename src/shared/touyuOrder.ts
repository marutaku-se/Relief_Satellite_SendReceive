import type {
  CustomerSearchField,
  TouyuFuelMethod,
  TouyuOrderRecord,
  TouyuOrderStatus,
} from './types';

export const DELIVERY_AREA_OPTIONS = [
  '',
  '北部エリア',
  '中部エリア',
  '南部エリア',
  '沿岸エリア',
] as const;

export const TRUCK_OPTIONS = [
  '',
  '1号車 (阿部)',
  '2号車 (佐々木)',
  '3号車 (鈴木)',
] as const;

export const PREFERRED_DATE_OPTIONS = ['本日', '明日', '明後日', '指定なし'] as const;

export const PREFERRED_TIME_SLOT_OPTIONS = [
  '指定なし',
  '午前 (09:00-12:00)',
  '午後 (13:00-17:00)',
  '夕方 (17:00-19:00)',
] as const;

export const TOUYU_ORDER_STATUS_OPTIONS: readonly TouyuOrderStatus[] = [
  '受付済',
  '配達中',
  '完了',
];

export const POLY_CAN_SIZE_OPTIONS = [18, 20] as const;

export const CUSTOMER_SEARCH_FIELD_OPTIONS: readonly {
  value: CustomerSearchField;
  label: string;
}[] = [
  { value: 'all', label: 'すべて' },
  { value: 'code', label: '顧客コード' },
  { value: 'kanji', label: '顧客名（漢字）' },
  { value: 'kana', label: '顧客名（カナ）' },
  { value: 'phone', label: '電話番号' },
  { value: 'address', label: '住所' },
];

export function formatLocalDateParts(date: Date): { ymd: string; isoDate: string } {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return {
    ymd: `${year}${month}${day}`,
    isoDate: `${year}-${month}-${day}`,
  };
}

export function formatOrderNumber(kaisyaCode: number, ymd: string, seq: number): string {
  const companyPart = String(Math.max(0, Math.trunc(kaisyaCode))).padStart(2, '0');
  const seqPart = String(Math.max(1, Math.trunc(seq))).padStart(3, '0');
  return `${companyPart}-${ymd}-${seqPart}`;
}

export function calculateOrderTotalLiters(params: {
  fuelMethod: TouyuFuelMethod;
  estimatedLiters?: number | null;
  specifiedLiters?: number | null;
  polyCanSizeL?: number | null;
  polyCanCount?: number | null;
}): number {
  let raw = 0;
  if (params.fuelMethod === 'home_full') {
    raw = Number(params.estimatedLiters ?? 0);
  } else if (params.fuelMethod === 'home_liter') {
    raw = Number(params.specifiedLiters ?? 0);
  } else if (params.fuelMethod === 'poly') {
    const size = Number(params.polyCanSizeL ?? 0);
    const count = Number(params.polyCanCount ?? 0);
    if (Number.isFinite(size) && Number.isFinite(count) && size > 0 && count > 0) {
      raw = size * count;
    }
  }
  if (!Number.isFinite(raw) || raw <= 0) {
    return 0;
  }
  return Math.round(raw * 10) / 10;
}

export function formatFuelMethodLabel(params: {
  fuelMethod: TouyuFuelMethod;
  polyCanSizeL?: number | null;
  polyCanCount?: number | null;
}): string {
  switch (params.fuelMethod) {
    case 'home_full':
      return 'ホームタンク (満タン)';
    case 'home_liter':
      return 'ホームタンク (リットル指定)';
    case 'poly':
      return `ポリタンク ${params.polyCanSizeL ?? 18}L × ${params.polyCanCount ?? 0}缶`;
  }
}

export function summarizeTouyuOrders(orders: readonly TouyuOrderRecord[]): {
  totalCount: number;
  unassignedCount: number;
  deliveringCount: number;
  totalLiters: number;
} {
  let unassignedCount = 0;
  let deliveringCount = 0;
  let litersSum = 0;
  for (const order of orders) {
    if (order.status === '受付済') {
      unassignedCount += 1;
    } else if (order.status === '配達中') {
      deliveringCount += 1;
    }
    if (Number.isFinite(order.totalLiters) && order.totalLiters > 0) {
      litersSum += order.totalLiters;
    }
  }
  return {
    totalCount: orders.length,
    unassignedCount,
    deliveringCount,
    totalLiters: Math.round(litersSum * 10) / 10,
  };
}

export function escapeSqlLikePattern(value: string): string {
  return value.replace(/[\\_%[\]]/g, (ch) => `\\${ch}`);
}
