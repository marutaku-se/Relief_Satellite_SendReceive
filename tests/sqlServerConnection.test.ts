import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_REQUEST_TIMEOUT_MS,
  buildFiveYearSeikyuBounds,
  buildMssqlConfig,
  connectWithRetry,
  isTransientConnectionError,
} from '../src/main/db/sqlServerClient';
import type { DbConnectionConfig } from '../src/shared/types';

const BASE_CONFIG: DbConnectionConfig = {
  serverRaw: 'PGT1574I63,1435\\MSSQLSERVER2',
  database: 'ハタリキ',
  user: 'sa',
  password: 'k123',
  encrypt: false,
  trustServerCertificate: true,
  connectionTimeoutMs: 15000,
  requestTimeoutMs: 30000,
};

function makeSqlError(code: string, message: string): Error & { code: string } {
  const err = new Error(message) as Error & { code: string };
  err.code = code;
  return err;
}

describe('buildMssqlConfig', () => {
  it('enables multiSubnetFailover and uses port directly when host,port\\instance is given', () => {
    const cfg = buildMssqlConfig(BASE_CONFIG);
    expect(cfg.server).toBe('PGT1574I63');
    expect(cfg.port).toBe(1435);
    expect(cfg.options?.multiSubnetFailover).toBe(true);
    expect(cfg.options?.instanceName).toBeUndefined();
    expect(cfg.connectionTimeout).toBe(15000);
    expect(cfg.requestTimeout).toBe(30000);
  });

  it('sets instanceName without port when host\\instance is given, and applies default timeouts when <= 0', () => {
    const cfg = buildMssqlConfig({
      ...BASE_CONFIG,
      serverRaw: 'PGT1574I63\\MSSQLSERVER2',
      connectionTimeoutMs: 0,
      requestTimeoutMs: -1,
    });
    expect(cfg.server).toBe('PGT1574I63');
    expect(cfg.port).toBeUndefined();
    expect(cfg.options?.instanceName).toBe('MSSQLSERVER2');
    expect(cfg.options?.multiSubnetFailover).toBe(true);
    expect(cfg.connectionTimeout).toBe(15000);
    expect(cfg.requestTimeout).toBe(DEFAULT_REQUEST_TIMEOUT_MS);
  });
});

describe('buildFiveYearSeikyuBounds', () => {
  it('computes 5-year range bounds for normal, leap-day, and 9999/12/31 dates', () => {
    expect(buildFiveYearSeikyuBounds('2026/12/25')).toEqual({
      startIso: '2021-12-25T00:00:00.000',
      endIso: '2026-12-25T23:59:59.997',
    });

    expect(buildFiveYearSeikyuBounds('2024/02/29')).toEqual({
      startIso: '2019-02-28T00:00:00.000',
      endIso: '2024-02-29T23:59:59.997',
    });

    expect(buildFiveYearSeikyuBounds('9999/12/31')).toEqual({
      startIso: '9994-12-31T00:00:00.000',
      endIso: '9999-12-31T23:59:59.997',
    });
  });
});

describe('isTransientConnectionError', () => {
  it('identifies ETIMEOUT and ESOCKET as transient errors', () => {
    expect(isTransientConnectionError(makeSqlError('ETIMEOUT', 'timeout'))).toBe(true);
    expect(isTransientConnectionError(makeSqlError('ESOCKET', 'socket error'))).toBe(true);
  });

  it('does not treat ELOGIN, EREQUEST, or plain errors as transient', () => {
    expect(isTransientConnectionError(makeSqlError('ELOGIN', 'login failed'))).toBe(false);
    expect(isTransientConnectionError(makeSqlError('EREQUEST', 'bad sql'))).toBe(false);
    expect(isTransientConnectionError(new Error('unknown'))).toBe(false);
    expect(isTransientConnectionError(null)).toBe(false);
  });
});

describe('connectWithRetry', () => {
  it('returns immediately when the first attempt succeeds', async () => {
    const connectFn = vi.fn().mockResolvedValue('ok');
    const result = await connectWithRetry(connectFn, { maxRetries: 1, retryDelayMs: 0 });
    expect(result).toBe('ok');
    expect(connectFn).toHaveBeenCalledTimes(1);
  });

  it('retries once on ETIMEOUT or ESOCKET and succeeds on the second attempt', async () => {
    const connectTimeoutFn = vi
      .fn()
      .mockRejectedValueOnce(makeSqlError('ETIMEOUT', 'Failed to connect'))
      .mockResolvedValueOnce('connected-after-timeout');
    expect(await connectWithRetry(connectTimeoutFn, { maxRetries: 1, retryDelayMs: 0 })).toBe(
      'connected-after-timeout',
    );
    expect(connectTimeoutFn).toHaveBeenCalledTimes(2);

    const connectSocketFn = vi
      .fn()
      .mockRejectedValueOnce(makeSqlError('ESOCKET', 'Failed to connect'))
      .mockResolvedValueOnce('connected-after-socket');
    expect(await connectWithRetry(connectSocketFn, { maxRetries: 1, retryDelayMs: 0 })).toBe(
      'connected-after-socket',
    );
    expect(connectSocketFn).toHaveBeenCalledTimes(2);
  });

  it('does not retry on ELOGIN and rethrows when all attempts fail with ETIMEOUT', async () => {
    const authFailFn = vi.fn().mockRejectedValue(makeSqlError('ELOGIN', 'login failed'));
    await expect(connectWithRetry(authFailFn, { maxRetries: 1, retryDelayMs: 0 })).rejects.toThrow(
      'login failed',
    );
    expect(authFailFn).toHaveBeenCalledTimes(1);

    const alwaysTimeoutFn = vi.fn().mockRejectedValue(makeSqlError('ETIMEOUT', 'still timed out'));
    await expect(
      connectWithRetry(alwaysTimeoutFn, { maxRetries: 1, retryDelayMs: 0 }),
    ).rejects.toThrow('still timed out');
    expect(alwaysTimeoutFn).toHaveBeenCalledTimes(2);
  });
});
