export interface ParsedSqlServerTarget {
  server: string;
  port?: number;
  instanceName?: string;
}

/**
 * SQL Server 接続文字列（例: "PGT1574I63,1435\\MSSQLSERVER2"）を
 * mssql / tedious ドライバ用の server / port / instanceName に分解する。
 *
 * tedious は port と instanceName の同時指定を許容しないため、
 * ポート番号が明示されている場合は port を優先して直接 TCP 接続する。
 */
export function parseSqlServerTarget(raw: string): ParsedSqlServerTarget {
  const trimmed = raw.trim().replace(/^tcp:/i, '').trim();
  if (!trimmed) {
    throw new Error('サーバー名を入力してください。');
  }

  const slashIndex = trimmed.indexOf('\\');
  const hostAndPort = slashIndex >= 0 ? trimmed.slice(0, slashIndex).trim() : trimmed;
  const rawInstance = slashIndex >= 0 ? trimmed.slice(slashIndex + 1).trim() : '';

  const commaIndex = hostAndPort.indexOf(',');
  const server = (commaIndex >= 0 ? hostAndPort.slice(0, commaIndex) : hostAndPort).trim();
  if (!server) {
    throw new Error('サーバー名が不正です。');
  }

  if (commaIndex >= 0) {
    const portText = hostAndPort.slice(commaIndex + 1).trim();
    if (!/^\d+$/.test(portText)) {
      throw new Error(`ポート番号が不正です: "${portText}"`);
    }
    const port = Number(portText);
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      throw new Error(`ポート番号は 1〜65535 の範囲で指定してください: ${port}`);
    }
    return { server, port };
  }

  if (rawInstance) {
    return { server, instanceName: rawInstance };
  }

  return { server };
}
