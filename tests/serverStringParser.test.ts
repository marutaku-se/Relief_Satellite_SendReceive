import { describe, expect, it } from 'vitest';
import { parseSqlServerTarget } from '../src/main/db/serverStringParser';

describe('parseSqlServerTarget', () => {
  it('parses host,port\\instanceName prioritizing explicit port', () => {
    expect(parseSqlServerTarget('PGT1574I63,1435\\MSSQLSERVER2')).toEqual({
      server: 'PGT1574I63',
      port: 1435,
    });
  });

  it('parses host\\instanceName without port', () => {
    expect(parseSqlServerTarget('PGT1574I63\\MSSQLSERVER2')).toEqual({
      server: 'PGT1574I63',
      instanceName: 'MSSQLSERVER2',
    });
  });

  it('parses host,port without instanceName', () => {
    expect(parseSqlServerTarget('192.168.1.10,1433')).toEqual({
      server: '192.168.1.10',
      port: 1433,
    });
  });

  it('strips tcp: prefix and whitespace', () => {
    expect(parseSqlServerTarget('  tcp:localhost,1435  ')).toEqual({
      server: 'localhost',
      port: 1435,
    });
  });

  it('throws on empty or invalid port', () => {
    expect(() => parseSqlServerTarget('   ')).toThrow();
    expect(() => parseSqlServerTarget('HOST,abc')).toThrow();
    expect(() => parseSqlServerTarget('HOST,99999')).toThrow();
  });
});
