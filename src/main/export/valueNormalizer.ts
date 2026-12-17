export function normalizeText(value: string | null | undefined): string {
  return value ?? '';
}

export function normalizeNullableInt(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }
  return Math.trunc(value);
}

export function normalizeIntOrZero(value: number | null | undefined): number {
  return normalizeNullableInt(value) ?? 0;
}

export function normalizeNumberOrZero(value: number | null | undefined): number {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return 0;
  }
  return Number(value);
}

export function normalizeBitOrZero(value: boolean | number | null | undefined): number {
  if (value === true) {
    return 1;
  }
  if (value === false || value === null || value === undefined || Number.isNaN(value)) {
    return 0;
  }
  return Number(value) !== 0 ? 1 : 0;
}
