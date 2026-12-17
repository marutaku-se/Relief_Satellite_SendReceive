import sql from 'mssql';
import {
  DEFAULT_KENSHIN_YOTEI_OPTIONS,
  type CodeRange,
  type CustomerExportFilter,
  type DataKenshinKonkaiRow,
  type DbConnectionConfig,
  type DbTestResult,
  type HaisouHikitoriRow,
  type HaisouYoukiMasterRow,
  type HaisouYoukiSetifileRow,
  type KaisyaFilter,
  type KenshinYearMonthCutoff,
  type KenshinYoteiOptions,
  type MasterHaisouYoteiRow,
  type MasterHyoujiRow,
  type MasterKaisyaRow,
  type MasterKenshinKakoRow,
  type MasterKenshinLeaseRow,
  type MasterKenshinRyoukinhyouRow,
  type MasterKenshinYoteiRow,
  type MasterKensinUriageMeisaiRow,
  type MasterKinyukikanRow,
  type MasterKokyakuKihonRow,
  type MasterKokyakuKoyuRow,
  type MasterKouzaFurikaeRow,
  type MasterKubunRow,
  type MasterNichijiSetteiKenshinRow,
  type MasterNyukosakiRow,
  type MasterSeikyuJissekiRow,
  type MasterSyouhinKokyakuRow,
  type MasterSyouhinRow,
  type MasterYoukiKouseiRow,
} from '../../shared/types';
import { mapSqlRecordToHyouji, type SqlServerHyoujiRecord } from '../export/hyoujiMapper';
import {
  mapSqlRecordToHaisouHikitori,
  type SqlServerHaisouHikitoriRecord,
} from '../export/haisouHikitoriMapper';
import {
  mapSqlRecordToHaisouYotei,
  type SqlServerHaisouYoteiRecord,
} from '../export/haisouYoteiMapper';
import {
  mapSqlRecordToHaisouYoukiMaster,
  type SqlServerHaisouYoukiMasterRecord,
} from '../export/haisouYoukiMasterMapper';
import {
  mapSqlRecordToHaisouYoukiSetifile,
  type SqlServerHaisouYoukiSetifileRecord,
} from '../export/haisouYoukiSetifileMapper';
import { mapSqlRecordToMasterKaisya, type SqlServerKaisyaRecord } from '../export/kaisyaMapper';
import {
  mapSqlRecordToKenshinKako,
  type SqlServerKenshinKakoRecord,
} from '../export/kenshinKakoMapper';
import { mapKenshinYoteiToKenshinKonkai } from '../export/kenshinKonkaiMapper';
import {
  mapSqlRecordToKenshinLease,
  type SqlServerKenshinLeaseRecord,
} from '../export/kenshinLeaseMapper';
import {
  mapSqlRecordToKenshinRyoukinhyou,
  type SqlServerKenshinRyoukinhyouRecord,
} from '../export/kenshinRyoukinhyouMapper';
import {
  mapSqlRecordToKensinUriageMeisai,
  type SqlServerKensinUriageMeisaiRecord,
} from '../export/kenshinUriageMeisaiMapper';
import {
  mapSqlRecordToKenshinYotei,
  type SqlServerKenshinYoteiRecord,
} from '../export/kenshinYoteiMapper';
import {
  mapSqlRecordToKinyukikan,
  type SqlServerKinyukikanRecord,
} from '../export/kinyukikanMapper';
import {
  mapSqlRecordToNyukosaki,
  type SqlServerNyukosakiRecord,
} from '../export/nyukosakiMapper';
import {
  mapSqlRecordToSyouhinKokyaku,
  type SqlServerSyouhinKokyakuRecord,
} from '../export/syouhinKokyakuMapper';
import {
  mapSqlRecordToKokyakuKihon,
  type SqlServerKokyakuKihonRecord,
} from '../export/kokyakuKihonMapper';
import {
  mapSqlRecordToKokyakuKoyu,
  type SqlServerKokyakuKoyuRecord,
} from '../export/kokyakuKoyuMapper';
import {
  mapSqlRecordToKouzaFurikae,
  type SqlServerKouzaFurikaeRecord,
} from '../export/kouzaFurikaeMapper';
import { mapSqlRecordToKubun, type SqlServerKubunRecord } from '../export/kubunMapper';
import { createNichijiSetteiKenshinRow } from '../export/nichijiSetteiKenshinMapper';
import {
  mapSqlRecordToSeikyuJisseki,
  type SqlServerSeikyuJissekiRecord,
} from '../export/seikyuJissekiMapper';
import { mapSqlRecordToSyouhin, type SqlServerSyouhinRecord } from '../export/syouhinMapper';
import {
  mapSqlRecordToYoukiKousei,
  type SqlServerYoukiKouseiRecord,
} from '../export/youkiKouseiMapper';
import { parseSqlServerTarget } from './serverStringParser';

export const DEFAULT_REQUEST_TIMEOUT_MS = 120000;

export function buildFiveYearSeikyuBounds(latestYmd: string): {
  startIso: string;
  endIso: string;
} {
  const match = latestYmd.trim().match(/^(\d{4})[/-](\d{2})[/-](\d{2})$/);
  if (!match) {
    throw new Error(`請求日付の解析に失敗しました: ${latestYmd}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const startYear = Math.max(1753, year - 5);
  const isLeap =
    (startYear % 4 === 0 && startYear % 100 !== 0) || startYear % 400 === 0;
  const startDay = month === 2 && day === 29 && !isLeap ? 28 : day;

  const yEnd = String(year).padStart(4, '0');
  const yStart = String(startYear).padStart(4, '0');
  const mm = String(month).padStart(2, '0');
  const ddStart = String(startDay).padStart(2, '0');
  const ddEnd = String(day).padStart(2, '0');

  return {
    startIso: `${yStart}-${mm}-${ddStart}T00:00:00.000`,
    endIso: `${yEnd}-${mm}-${ddEnd}T23:59:59.997`,
  };
}

export function buildMssqlConfig(config: DbConnectionConfig): sql.config {
  const database = config.database.trim();
  const user = config.user.trim();
  if (!database) {
    throw new Error('データベース名を入力してください。');
  }
  if (!user) {
    throw new Error('ログインIDを入力してください。');
  }

  const target = parseSqlServerTarget(config.serverRaw);

  return {
    server: target.server,
    port: target.port,
    database,
    user,
    password: config.password,
    connectionTimeout: config.connectionTimeoutMs > 0 ? config.connectionTimeoutMs : 15000,
    requestTimeout:
      config.requestTimeoutMs > 0 ? config.requestTimeoutMs : DEFAULT_REQUEST_TIMEOUT_MS,
    options: {
      encrypt: config.encrypt,
      trustServerCertificate: config.trustServerCertificate,
      multiSubnetFailover: true,
      ...(target.instanceName ? { instanceName: target.instanceName } : {}),
    },
  };
}

export function formatSqlErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return String(error);
  }
  const code = (error as { code?: string }).code;
  switch (code) {
    case 'ELOGIN':
      return `SQL Server のログイン認証に失敗しました（ユーザー名・パスワードをご確認ください）: ${error.message}`;
    case 'ETIMEOUT':
      return `SQL Server への接続またはクエリがタイムアウトしました（サーバー名・ポート・ファイアウォールをご確認ください）: ${error.message}`;
    case 'ESOCKET':
      return `SQL Server に接続できませんでした（ネットワークまたはサーバー稼働状況をご確認ください）: ${error.message}`;
    case 'EREQUEST':
      return `SQL 実行エラーが発生しました（対象データベースやテーブルの存在をご確認ください）: ${error.message}`;
    default:
      return error.message;
  }
}

export function isTransientConnectionError(error: unknown): boolean {
  if (!error || typeof error !== 'object') {
    return false;
  }
  const code = (error as { code?: unknown }).code;
  return code === 'ETIMEOUT' || code === 'ESOCKET';
}

export async function connectWithRetry<T>(
  connectFn: () => Promise<T>,
  options?: { maxRetries?: number; retryDelayMs?: number },
): Promise<T> {
  const maxRetries = options?.maxRetries ?? 1;
  const retryDelayMs = options?.retryDelayMs ?? 500;

  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await connectFn();
    } catch (error) {
      lastError = error;
      if (attempt < maxRetries && isTransientConnectionError(error)) {
        if (retryDelayMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
        }
        continue;
      }
      throw error;
    }
  }
  throw lastError;
}

export async function withPool<T>(
  config: DbConnectionConfig,
  fn: (pool: sql.ConnectionPool) => Promise<T>,
): Promise<T> {
  const sqlConfig = buildMssqlConfig(config);
  const pool = await connectWithRetry(async () => {
    const candidate = new sql.ConnectionPool(sqlConfig);
    try {
      await candidate.connect();
      return candidate;
    } catch (error) {
      await candidate.close().catch(() => undefined);
      throw error;
    }
  });
  try {
    return await fn(pool);
  } finally {
    await pool.close().catch(() => undefined);
  }
}

export async function testSqlServerConnection(config: DbConnectionConfig): Promise<DbTestResult> {
  try {
    return await withPool(config, async (pool) => {
      const result = await pool.request().query<{ dbName: string; version: string }>(
        'SELECT DB_NAME() AS dbName, @@VERSION AS version',
      );
      const row = result.recordset[0];
      const firstLineVersion = row?.version ? row.version.split(/\r?\n/)[0].trim() : undefined;
      return {
        ok: true,
        message: `データベース「${row?.dbName ?? config.database}」への接続に成功しました。`,
        databaseName: row?.dbName,
        serverVersion: firstLineVersion,
      };
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export interface RangeLimits {
  min?: number;
  max?: number;
}

export function validateRangeBound(
  label: string,
  range: CodeRange,
  limits?: RangeLimits,
): void {
  const checkValue = (sideLabel: string, value: number | null) => {
    if (value === null) return;
    if (!Number.isInteger(value)) {
      throw new Error(`${label}（${sideLabel}）は整数で入力してください。`);
    }
    if (limits?.min !== undefined && value < limits.min) {
      throw new Error(`${label}（${sideLabel}）は ${limits.min} 以上で入力してください。`);
    }
    if (limits?.max !== undefined && value > limits.max) {
      throw new Error(`${label}（${sideLabel}）は ${limits.max} 以下で入力してください。`);
    }
  };

  checkValue('開始', range.from);
  checkValue('終了', range.to);

  if (range.from !== null && range.to !== null && range.from > range.to) {
    throw new Error(`${label}の開始値は終了値以下を指定してください。`);
  }
}

export function buildKenshinCutoffYmd(cutoff: KenshinYearMonthCutoff): string | null {
  const { year, month } = cutoff;
  if (year === null && month === null) {
    return null;
  }
  if (year === null || month === null) {
    throw new Error('検針年月は西暦年（開始欄）と月（終了欄）の両方を入力してください。');
  }
  if (!Number.isInteger(year) || year < 1900 || year > 2999) {
    throw new Error('検針年月の西暦年は 1900〜2999 の整数で入力してください。');
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error('検針年月の月は 1〜12 の整数で入力してください。');
  }
  return `${String(year).padStart(4, '0')}/${String(month).padStart(2, '0')}/01`;
}

export interface KenshinTargetMonthBounds {
  cutoffYmd: string;
  monthStartYmd: string;
  monthEndYmd: string;
  uriageStartYmd: string;
  uriageEndExclusiveYmd: string;
}

export function buildKenshinTargetMonthBounds(
  cutoff: KenshinYearMonthCutoff,
): KenshinTargetMonthBounds {
  const cutoffYmd = buildKenshinCutoffYmd(cutoff);
  if (!cutoffYmd || cutoff.year === null || cutoff.month === null) {
    throw new Error('検針業務を実行する場合は「検針年月（年・月）」の両方を入力してください。');
  }

  const { year, month } = cutoff;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const prevYear = month === 1 ? year - 1 : year;
  const prevMonth = month === 1 ? 12 : month - 1;
  const nextYear = month === 12 ? year + 1 : year;
  const nextMonth = month === 12 ? 1 : month + 1;

  const pad4 = (v: number) => String(v).padStart(4, '0');
  const pad2 = (v: number) => String(v).padStart(2, '0');

  return {
    cutoffYmd,
    monthStartYmd: cutoffYmd,
    monthEndYmd: `${pad4(year)}/${pad2(month)}/${pad2(lastDay)}`,
    uriageStartYmd: `${pad4(prevYear)}/${pad2(prevMonth)}/01`,
    uriageEndExclusiveYmd: `${pad4(nextYear)}/${pad2(nextMonth)}/01`,
  };
}

export function validateKaisyaFilter(filter: KaisyaFilter): void {
  validateRangeBound('会社コード', { from: filter.codeFrom, to: filter.codeTo });
}

export function validateCustomerExportFilter(
  filter: CustomerExportFilter,
  options?: { requireKenshinNengetu?: boolean },
): void {
  validateRangeBound('会社コード', filter.kaisyaCode);
  validateRangeBound('地区コード', filter.chikuCode);
  validateRangeBound('顧客コード', filter.kokyakuCode);
  validateRangeBound('枝番号', filter.edaBangou);
  validateRangeBound('配送センター', filter.haisouCenter, { min: 0, max: 255 });
  validateRangeBound('担当者コード', filter.tantousyaCode);
  if (options?.requireKenshinNengetu) {
    buildKenshinTargetMonthBounds(filter.kenshinNengetu);
  } else {
    buildKenshinCutoffYmd(filter.kenshinNengetu);
  }
  validateRangeBound('検針予定日', filter.kensinYoteibi, { min: 0, max: 99 });
  validateRangeBound('請求締日', filter.seikyuSimebi, { min: 0, max: 255 });
}

export async function fetchCompanyMasters(
  config: DbConnectionConfig,
  filter: KaisyaFilter,
): Promise<MasterKaisyaRow[]> {
  validateKaisyaFilter(filter);

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      request.input('codeFrom', sql.Int, filter.codeFrom);
      request.input('codeTo', sql.Int, filter.codeTo);
      request.input('excludeDeleted', sql.Bit, filter.excludeDeleted ? 1 : 0);

      const query = `
        SELECT
          [会社コード] AS kaisya_code,
          [会社名(漢字)] AS kaisyamei,
          [住所1(漢字)] AS jyusyo1,
          [住所2(漢字)] AS jyusyo2,
          [電話番号1] AS denwabangou,
          [料金表使用会社] AS ryoukinhyou_siyoukaisya
        FROM [dbo].[TA-会社マスタ]
        WHERE (@codeFrom IS NULL OR [会社コード] >= @codeFrom)
          AND (@codeTo IS NULL OR [会社コード] <= @codeTo)
          AND (@excludeDeleted = 0 OR [削除フラグ] = 0 OR [削除フラグ] IS NULL)
        ORDER BY [会社コード] ASC, [ID] ASC
      `;

      const result = await request.query<SqlServerKaisyaRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToMasterKaisya(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

function bindCustomerFilterParams(request: sql.Request, filter: CustomerExportFilter): void {
  const kenshinCutoffYmd = buildKenshinCutoffYmd(filter.kenshinNengetu);
  const kensinJyunroFrom = filter.kensinJyunro.from?.trim() || null;
  const kensinJyunroTo = filter.kensinJyunro.to?.trim() || null;

  request.input('kaisyaFrom', sql.Int, filter.kaisyaCode.from);
  request.input('kaisyaTo', sql.Int, filter.kaisyaCode.to);
  request.input('chikuFrom', sql.Int, filter.chikuCode.from);
  request.input('chikuTo', sql.Int, filter.chikuCode.to);
  request.input('kokyakuFrom', sql.Int, filter.kokyakuCode.from);
  request.input('kokyakuTo', sql.Int, filter.kokyakuCode.to);
  request.input('edaFrom', sql.Int, filter.edaBangou.from);
  request.input('edaTo', sql.Int, filter.edaBangou.to);
  request.input('haisouCenterFrom', sql.TinyInt, filter.haisouCenter.from);
  request.input('haisouCenterTo', sql.TinyInt, filter.haisouCenter.to);
  request.input('tantousyaFrom', sql.Int, filter.tantousyaCode.from);
  request.input('tantousyaTo', sql.Int, filter.tantousyaCode.to);
  request.input('kensinJyunroFrom', sql.NVarChar(15), kensinJyunroFrom);
  request.input('kensinJyunroTo', sql.NVarChar(15), kensinJyunroTo);
  request.input('kenshinCutoffYmd', sql.VarChar(10), kenshinCutoffYmd);
  request.input('kensinYoteibiFrom', sql.TinyInt, filter.kensinYoteibi.from);
  request.input('kensinYoteibiTo', sql.TinyInt, filter.kensinYoteibi.to);
  request.input('seikyuSimebiFrom', sql.TinyInt, filter.seikyuSimebi.from);
  request.input('seikyuSimebiTo', sql.TinyInt, filter.seikyuSimebi.to);
  request.input('excludeDeleted', sql.Bit, filter.excludeDeleted ? 1 : 0);
}

function buildCustomerFilterConditions(primaryAlias: 'k1' | 'k2'): string {
  return `
      AND (@kaisyaFrom IS NULL OR ${primaryAlias}.[会社コード] >= @kaisyaFrom)
      AND (@kaisyaTo IS NULL OR ${primaryAlias}.[会社コード] <= @kaisyaTo)
      AND (@chikuFrom IS NULL OR ${primaryAlias}.[地区コード] >= @chikuFrom)
      AND (@chikuTo IS NULL OR ${primaryAlias}.[地区コード] <= @chikuTo)
      AND (@kokyakuFrom IS NULL OR ${primaryAlias}.[顧客コード] >= @kokyakuFrom)
      AND (@kokyakuTo IS NULL OR ${primaryAlias}.[顧客コード] <= @kokyakuTo)
      AND (@edaFrom IS NULL OR ${primaryAlias}.[枝番号] >= @edaFrom)
      AND (@edaTo IS NULL OR ${primaryAlias}.[枝番号] <= @edaTo)
      AND (@haisouCenterFrom IS NULL OR k2.[配送センタ区分] >= @haisouCenterFrom)
      AND (@haisouCenterTo IS NULL OR k2.[配送センタ区分] <= @haisouCenterTo)
      AND (@tantousyaFrom IS NULL OR k2.[検針担当者] >= @tantousyaFrom)
      AND (@tantousyaTo IS NULL OR k2.[検針担当者] <= @tantousyaTo)
      AND (@kensinJyunroFrom IS NULL OR k2.[検針順路コード] >= @kensinJyunroFrom)
      AND (@kensinJyunroTo IS NULL OR k2.[検針順路コード] <= @kensinJyunroTo)
      AND (@kenshinCutoffYmd IS NULL OR (k2.[検針日付] IS NOT NULL AND CONVERT(varchar(10), k2.[検針日付], 111) < @kenshinCutoffYmd))
      AND (@kensinYoteibiFrom IS NULL OR k2.[検針予定日] >= @kensinYoteibiFrom)
      AND (@kensinYoteibiTo IS NULL OR k2.[検針予定日] <= @kensinYoteibiTo)
      AND (@seikyuSimebiFrom IS NULL OR k1.[締日1] >= @seikyuSimebiFrom)
      AND (@seikyuSimebiTo IS NULL OR k1.[締日1] <= @seikyuSimebiTo)
  `;
}

function buildCustomerWhereClause(primaryAlias: 'k1' | 'k2'): string {
  return `
    WHERE ${primaryAlias}.[履歴番号] = 0
      ${buildCustomerFilterConditions(primaryAlias)}
      AND (@excludeDeleted = 0 OR ${primaryAlias}.[削除フラグ] = 0 OR ${primaryAlias}.[削除フラグ] IS NULL)
    ORDER BY ${primaryAlias}.[会社コード] ASC, ${primaryAlias}.[地区コード] ASC, ${primaryAlias}.[顧客コード] ASC, ${primaryAlias}.[枝番号] ASC, ${primaryAlias}.[ID] ASC
  `;
}

export async function fetchKokyakuKoyu(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
): Promise<MasterKokyakuKoyuRow[]> {
  validateCustomerExportFilter(filter);

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      bindCustomerFilterParams(request, filter);

      const query = `
        SELECT
          k1.[会社コード] AS kaisya_code,
          k1.[地区コード] AS chiku_code,
          k1.[顧客コード] AS kokyaku_code,
          k1.[枝番号] AS eda_bangou,
          k1.[顧客名(カナ)] AS kokyaku_kana,
          k1.[顧客名(漢字)] AS kokyaku_kanji,
          k1.[郵便番号1] AS yubin_bangou1,
          k1.[郵便番号2] AS yubin_bangou2,
          k1.[住所1(漢字)] AS jyusyo1_kanji,
          k1.[住所2(漢字)] AS jyusyo2_kanji,
          k1.[電話番号1] AS denwa1,
          k1.[電話番号2] AS denwa2,
          k1.[FAX番号] AS fax,
          k1.[地図番号] AS chizu_bangou,
          k1.[入金方法] AS nyukin_houhou,
          k1.[請求先区分] AS seikyu_kubun,
          k1.[請求先コード] AS seikyusaki_code,
          k1.[消費税区分] AS syouhizeikubun,
          k1.[消費税区分2] AS syouhizeikubun2
        FROM [dbo].[TA-顧客マスタ01(固有)] AS k1
        LEFT JOIN [dbo].[TA-顧客マスタ02(基本)] AS k2
          ON k2.[会社コード] = k1.[会社コード]
          AND k2.[地区コード] = k1.[地区コード]
          AND k2.[顧客コード] = k1.[顧客コード]
          AND k2.[枝番号] = k1.[枝番号]
          AND k2.[履歴番号] = 0
        ${buildCustomerWhereClause('k1')}
        OPTION (RECOMPILE)
      `;

      const result = await request.query<SqlServerKokyakuKoyuRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToKokyakuKoyu(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchKokyakuKihon(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
): Promise<MasterKokyakuKihonRow[]> {
  validateCustomerExportFilter(filter);

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      bindCustomerFilterParams(request, filter);

      const query = `
        DECLARE @gasSyouhinCode nvarchar(8) = (
          SELECT TOP 1 [ガス商品コード]
          FROM [dbo].[TJ-条件マスタ01(固有)]
          WHERE [条件コード] = 0
        );

        SELECT
          k2.[会社コード] AS kaisya_code,
          k2.[地区コード] AS chiku_code,
          k2.[顧客コード] AS kokyaku_code,
          k2.[枝番号] AS eda_bangou,
          k2.[供給区分] AS kyoukyu_kubun,
          k2.[用途区分] AS youto_kubun,
          k2.[施設区分] AS sisetsu_kubun,
          k2.[調査点検表番号] AS cyousatenkenhyou_bangou,
          k2.[保安センタ] AS hoan_senta,
          k2.[保安担当者] AS hoan_tantousya,
          k2.[販売店からの距離] AS hanbaiten_kyori,
          k2.[大規模飲食店] AS daikibo_insyokuten,
          k2.[建築物区分] AS kenchiku_kubun,
          k2.[検針担当者] AS kensin_tantousya,
          k2.[配送センタ区分] AS haisousenta_kubun,
          k2.[配送担当者] AS haisou_tantousya,
          CONVERT(varchar(10), k2.[検針日付], 111) AS kensin_hiduke,
          k2.[検針指針] AS kensin_sisin,
          k2.[検針指針2] AS kensin_sisin2,
          k2.[検針指針3] AS kensin_sisin3,
          k2.[検針指針4] AS kensin_sisin4,
          k2.[検針指針5] AS kensin_sisin5,
          k2.[検針使用量] AS kensin_syouryou,
          k2.[検針時日当り] AS kensin_hiatari,
          CONVERT(varchar(10), k2.[メータ切替日付], 111) AS metakirikae_hiduke,
          k2.[旧メータ指針] AS kyumeta_sisin,
          k2.[新メータ指針] AS sinmeta_sisin,
          k2.[旧メータ使用量] AS kyumeta_siyouryou,
          k2.[メータ換算] AS mater_kansan,
          k2.[ハイブリッドメータ区分] AS haiburiddo_kubun,
          k2.[開閉栓区分] AS kaiheisen_kubun,
          CONVERT(varchar(10), k2.[開閉栓日付], 111) AS kaiheisen_hiduke,
          k2.[開閉栓指針] AS kaiheisen_sisin,
          CASE WHEN k2.[料金表単価区分] = 0 THEN 0 ELSE COALESCE(k2.[ガス料金表番号], 0) END AS ryoukin_no,
          CASE WHEN k2.[料金表単価区分] = 0 THEN COALESCE(T2.[設定単価1], 0) ELSE 0 END AS keiyaku_tanka1,
          COALESCE(T3.[基本料金], 0) AS kihon_ryoukin,
          k2.[検針順路コード] AS kensin_jyunro,
          k2.[配送順路コード] AS haisou_jyunro,
          k2.[簡易ガス区分] AS kanigas_kubun,
          k2.[集中監視区分] AS syutyukanshi_kubun,
          k2.[配送方式] AS haisou_houshiki,
          k2.[交換区分] AS koukan_kubun,
          k2.[配送担当者] AS haisou_tantousya_code,
          k2.[配送親コード] AS haisou_oya_code,
          k2.[配送区分] AS haisou_kubun,
          k2.[配送票印刷区分] AS haisouhyou_insatsu_kubun,
          k2.[配送指示区分] AS haisou_shiji_kubun,
          CONVERT(varchar(10), k2.[配送日付], 111) AS haisou_hiduke,
          k2.[配送指針] AS haisou_shishin,
          k2.[配送使用量] AS haisou_shiyouryou,
          k2.[配送時日当り] AS haisou_1nichi_siyou,
          CONVERT(varchar(10), k2.[配送予定日1], 111) AS haisou_yoteibi,
          k2.[配送予想指針1] AS haisou_yosoushishin,
          k2.[予想1日使用量] AS haisou_yosou_1nichi_siyou,
          CONVERT(varchar(10), k2.[ガス切れ日付], 111) AS gasukirebi,
          k2.[ガス切れ指針] AS gasukire_shishin
        FROM [dbo].[TA-顧客マスタ02(基本)] AS k2
        LEFT JOIN [dbo].[TA-顧客マスタ01(固有)] AS k1
          ON k1.[会社コード] = k2.[会社コード]
          AND k1.[地区コード] = k2.[地区コード]
          AND k1.[顧客コード] = k2.[顧客コード]
          AND k1.[枝番号] = k2.[枝番号]
          AND k1.[履歴番号] = 0
        LEFT JOIN [dbo].[TA-顧客マスタ06(単価)] AS T2
          ON k2.[会社コード] = T2.[会社コード]
          AND k2.[地区コード] = T2.[地区コード]
          AND k2.[顧客コード] = T2.[顧客コード]
          AND k2.[枝番号] = T2.[枝番号]
          AND T2.[商品コード] = @gasSyouhinCode
        LEFT JOIN [dbo].[TD-料金テーブル] AS T3
          ON T3.[料金表番号] = k2.[ガス料金表番号]
          AND T3.[会社コード] = (
            SELECT TOP 1 [料金表使用会社]
            FROM [dbo].[TA-会社マスタ]
            WHERE [会社コード] = k2.[会社コード]
            ORDER BY [削除フラグ] ASC, [ID] ASC
          )
          AND T3.[明細番号] = 0
        ${buildCustomerWhereClause('k2')}
        OPTION (RECOMPILE)
      `;

      const result = await request.query<SqlServerKokyakuKihonRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToKokyakuKihon(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

async function fetchUnfilteredMaster<TRecord, TRow>(
  config: DbConnectionConfig,
  excludeDeleted: boolean,
  query: string,
  mapRecord: (record: TRecord, index: number) => TRow,
): Promise<TRow[]> {
  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      request.input('excludeDeleted', sql.Bit, excludeDeleted ? 1 : 0);
      const result = await request.query<TRecord>(query);
      return result.recordset.map((record, index) => mapRecord(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchKinyukikan(
  config: DbConnectionConfig,
  excludeDeleted: boolean,
): Promise<MasterKinyukikanRow[]> {
  return fetchUnfilteredMaster<SqlServerKinyukikanRecord, MasterKinyukikanRow>(
    config,
    excludeDeleted,
    `
      SELECT
        [銀行番号] AS ginkou_code,
        [支店番号] AS siten_code,
        [銀行名(漢字)] AS ginkoumei,
        [支店名(漢字)] AS sitenmei
      FROM [dbo].[TA-金融機関マスタ]
      WHERE (@excludeDeleted = 0 OR [削除フラグ] = 0 OR [削除フラグ] IS NULL)
      ORDER BY [銀行番号] ASC, [支店番号] ASC, [ID] ASC
    `,
    mapSqlRecordToKinyukikan,
  );
}

export async function fetchKubun(
  config: DbConnectionConfig,
  excludeDeleted: boolean,
): Promise<MasterKubunRow[]> {
  return fetchUnfilteredMaster<SqlServerKubunRecord, MasterKubunRow>(
    config,
    excludeDeleted,
    `
      SELECT
        [区分1] AS kubun1,
        [区分2] AS kubun2,
        [区分コード] AS kubun_code,
        [区分名1] AS kubunmei1,
        [区分名2] AS kubunmei2,
        [区分名3] AS kubunmei3,
        [区分名4] AS kubunmei4
      FROM [dbo].[TD-区分テーブル]
      WHERE (@excludeDeleted = 0 OR [削除フラグ] = 0 OR [削除フラグ] IS NULL)
      ORDER BY [区分1] ASC, [区分2] ASC, [区分コード] ASC, [ID] ASC
    `,
    mapSqlRecordToKubun,
  );
}

export async function fetchHyouji(
  config: DbConnectionConfig,
  excludeDeleted: boolean,
): Promise<MasterHyoujiRow[]> {
  return fetchUnfilteredMaster<SqlServerHyoujiRecord, MasterHyoujiRow>(
    config,
    excludeDeleted,
    `
      SELECT
        [表示区分] AS hyouji_kubun,
        [表示コード] AS hyouji_code,
        [表示名1] AS hyoujimei1,
        [表示名2] AS hyoujimei2
      FROM [dbo].[TD-表示テーブル]
      WHERE (@excludeDeleted = 0 OR [削除フラグ] = 0 OR [削除フラグ] IS NULL)
      ORDER BY [表示区分] ASC, [表示コード] ASC, [ID] ASC
    `,
    mapSqlRecordToHyouji,
  );
}

export async function fetchSyouhin(
  config: DbConnectionConfig,
  excludeDeleted: boolean,
): Promise<MasterSyouhinRow[]> {
  return fetchUnfilteredMaster<SqlServerSyouhinRecord, MasterSyouhinRow>(
    config,
    excludeDeleted,
    `
      SELECT
        [商品コード] AS syouhin_code,
        [商品名(漢字)] AS syouhin_kanji,
        [商品名(カナ)] AS syouhin_kana,
        [消費税区分] AS syouhizeikubun,
        [消費税率] AS syouhizeiritu,
        [軽減税率区分] AS keigenzeiritukubun,
        [非課税単価] AS hikazei_tanka,
        [単位] AS tani
      FROM [dbo].[TA-商品マスタ]
      WHERE (@excludeDeleted = 0 OR [削除フラグ] = 0 OR [削除フラグ] IS NULL)
      ORDER BY [商品コード] ASC, [ID] ASC
    `,
    mapSqlRecordToSyouhin,
  );
}

function buildCustomerChildJoinAndWhere(childAlias: 'kf' | 'k3' | 's'): string {
  return `
    INNER JOIN [dbo].[TA-顧客マスタ01(固有)] AS k1
      ON k1.[会社コード] = ${childAlias}.[会社コード]
      AND k1.[地区コード] = ${childAlias}.[地区コード]
      AND k1.[顧客コード] = ${childAlias}.[顧客コード]
      AND k1.[枝番号] = ${childAlias}.[枝番号]
      AND k1.[履歴番号] = 0
    LEFT JOIN [dbo].[TA-顧客マスタ02(基本)] AS k2
      ON k2.[会社コード] = k1.[会社コード]
      AND k2.[地区コード] = k1.[地区コード]
      AND k2.[顧客コード] = k1.[顧客コード]
      AND k2.[枝番号] = k1.[枝番号]
      AND k2.[履歴番号] = 0
    WHERE ${childAlias}.[履歴番号] = 0
      AND (@kaisyaFrom IS NULL OR ${childAlias}.[会社コード] >= @kaisyaFrom)
      AND (@kaisyaTo IS NULL OR ${childAlias}.[会社コード] <= @kaisyaTo)
      AND (@chikuFrom IS NULL OR ${childAlias}.[地区コード] >= @chikuFrom)
      AND (@chikuTo IS NULL OR ${childAlias}.[地区コード] <= @chikuTo)
      AND (@kokyakuFrom IS NULL OR ${childAlias}.[顧客コード] >= @kokyakuFrom)
      AND (@kokyakuTo IS NULL OR ${childAlias}.[顧客コード] <= @kokyakuTo)
      AND (@edaFrom IS NULL OR ${childAlias}.[枝番号] >= @edaFrom)
      AND (@edaTo IS NULL OR ${childAlias}.[枝番号] <= @edaTo)
      ${buildCustomerFilterConditions('k1')}
      AND (@excludeDeleted = 0 OR ((${childAlias}.[削除フラグ] = 0 OR ${childAlias}.[削除フラグ] IS NULL) AND (k1.[削除フラグ] = 0 OR k1.[削除フラグ] IS NULL)))
  `;
}

export async function fetchKouzaFurikae(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
): Promise<MasterKouzaFurikaeRow[]> {
  validateCustomerExportFilter(filter);

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      bindCustomerFilterParams(request, filter);

      const query = `
        SELECT
          kf.[会社コード] AS kaisya_code,
          kf.[地区コード] AS chiku_code,
          kf.[顧客コード] AS kokyaku_code,
          kf.[枝番号] AS eda_bangou,
          kf.[履歴番号] AS rireki_bangou,
          kf.[入金方法] AS nyukin_houhou,
          CONVERT(varchar(10), kf.[年月], 111) AS nengetu,
          kf.[締日] AS simebi,
          kf.[銀行番号] AS ginkou_bangou,
          kf.[支店番号] AS siten_bangou,
          kf.[預金種別] AS yokin_syubetu,
          CONVERT(varchar(10), kf.[引落日], 111) AS hikiotoshibi,
          kf.[振替結果コード] AS furikaekekkacode,
          kf.[請求金額(修正後)] AS seikyu_kingaku,
          kf.[入金作成済フラグ] AS nyukinsakusei_flg
        FROM [dbo].[TC-口座振替ファイル] AS kf
        ${buildCustomerChildJoinAndWhere('kf')}
        ORDER BY kf.[会社コード] ASC, kf.[地区コード] ASC, kf.[顧客コード] ASC, kf.[枝番号] ASC, kf.[履歴番号] ASC, kf.[ID] ASC
        OPTION (RECOMPILE)
      `;

      const result = await request.query<SqlServerKouzaFurikaeRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToKouzaFurikae(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchYoukiKousei(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
): Promise<MasterYoukiKouseiRow[]> {
  validateCustomerExportFilter(filter);

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      bindCustomerFilterParams(request, filter);

      const query = `
        SELECT
          k3.[会社コード] AS kaisya_code,
          k3.[地区コード] AS chiku_code,
          k3.[顧客コード] AS kokyaku_code,
          k3.[枝番号] AS eda_bangou,
          k3.[明細番号] AS meisai_bangou,
          k3.[設置容器容量] AS settiyouki_youryou,
          k3.[設置容器本数] AS settiyouki_honsu1,
          k3.[設置容量] AS setti_youryou1,
          k3.[交換容器本数1] AS koukanyouki_honsu1,
          k3.[交換容量1] AS koukan_youryou1,
          k3.[交換容器本数2] AS koukanyouki_honsu2,
          k3.[交換容量2] AS koukan_youryou2
        FROM [dbo].[TA-顧客マスタ03(容器設置構成)] AS k3
        ${buildCustomerChildJoinAndWhere('k3')}
        ORDER BY k3.[会社コード] ASC, k3.[地区コード] ASC, k3.[顧客コード] ASC, k3.[枝番号] ASC, k3.[明細番号] ASC, k3.[ID] ASC
        OPTION (RECOMPILE)
      `;

      const result = await request.query<SqlServerYoukiKouseiRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToYoukiKousei(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchSeikyuJisseki(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
): Promise<MasterSeikyuJissekiRow[]> {
  validateCustomerExportFilter(filter);

  try {
    return await withPool(config, async (pool) => {
      const maxRequest = pool.request();
      bindCustomerFilterParams(maxRequest, filter);

      const maxQuery = `
        SELECT
          CONVERT(varchar(10), MAX(s.[請求日付]), 111) AS latest_ymd
        FROM [dbo].[TC-顧客実績ファイル2(請求)] AS s
        ${buildCustomerChildJoinAndWhere('s')}
          AND s.[請求日付] IS NOT NULL
        OPTION (RECOMPILE)
      `;

      const maxResult = await maxRequest.query<{ latest_ymd: string | null }>(maxQuery);
      const latestYmd = maxResult.recordset[0]?.latest_ymd;
      if (!latestYmd) {
        return [];
      }

      const { startIso, endIso } = buildFiveYearSeikyuBounds(latestYmd);
      const fetchRequest = pool.request();
      bindCustomerFilterParams(fetchRequest, filter);
      fetchRequest.input('startDateIso', sql.VarChar(23), startIso);
      fetchRequest.input('endDateIso', sql.VarChar(23), endIso);

      const query = `
        SELECT
          s.[会社コード] AS kaisya_code,
          s.[地区コード] AS chiku_code,
          s.[顧客コード] AS kokyaku_code,
          s.[枝番号] AS eda_bangou,
          CONVERT(varchar(10), s.[請求日付], 111) AS seikyu_hiduke,
          s.[前回請求金額] AS zenkai_seikyu_kingaku,
          s.[今回入金金額] AS konkai_nyukin_kingaku,
          s.[今回調整金額] AS konkai_cyousei_kingaku,
          s.[今回売上金額] AS konkai_uriage_kingaku,
          s.[今回消費税] AS konkai_syouhizei,
          s.[今回軽油税] AS konkai_keiyuzei
        FROM [dbo].[TC-顧客実績ファイル2(請求)] AS s
        ${buildCustomerChildJoinAndWhere('s')}
          AND s.[請求日付] IS NOT NULL
          AND s.[請求日付] >= CONVERT(datetime, @startDateIso, 126)
          AND s.[請求日付] <= CONVERT(datetime, @endDateIso, 126)
        ORDER BY s.[会社コード] ASC, s.[地区コード] ASC, s.[顧客コード] ASC, s.[枝番号] ASC, s.[請求日付] ASC, s.[ID] ASC
        OPTION (RECOMPILE)
      `;

      const result = await fetchRequest.query<SqlServerSeikyuJissekiRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToSeikyuJisseki(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchNichijiSetteiKenshin(
  config: DbConnectionConfig,
): Promise<MasterNichijiSetteiKenshinRow> {
  try {
    return await withPool(config, async (pool) => {
      const result = await pool.request().query<{ syouhizeiritu1: number | null }>(`
        SELECT TOP 1
          [消費税率2] AS syouhizeiritu1
        FROM [dbo].[TJ-条件マスタ01(固有)]
        WHERE [条件コード] = 0
      `);
      return createNichijiSetteiKenshinRow(result.recordset[0]?.syouhizeiritu1);
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

const KENSHIN_YOTEI_OPTION_SPECS: ReadonlyArray<{
  key: keyof KenshinYoteiOptions;
  param: string;
  sqlConditionWhenDisabled: string;
}> = [
  {
    key: 'includeHeisen',
    param: 'includeHeisen',
    sqlConditionWhenDisabled: '(k2.[開閉栓区分] < 2 OR k2.[開閉栓区分] IS NULL)',
  },
  {
    key: 'includeDenpyo',
    param: 'includeDenpyo',
    sqlConditionWhenDisabled: '(k2.[検針区分] <> 1 OR k2.[検針区分] IS NULL)',
  },
  {
    key: 'includeHht',
    param: 'includeHht',
    sqlConditionWhenDisabled: '(k2.[検針区分] <> 2 OR k2.[検針区分] IS NULL)',
  },
  {
    key: 'includeSyutyu',
    param: 'includeSyutyu',
    sqlConditionWhenDisabled: '(k2.[検針区分] <> 3 OR k2.[検針区分] IS NULL)',
  },
  {
    key: 'includeGaibu',
    param: 'includeGaibu',
    sqlConditionWhenDisabled: '(k2.[検針区分] <> 4 OR k2.[検針区分] IS NULL)',
  },
  {
    key: 'includeIppanGas',
    param: 'includeIppanGas',
    sqlConditionWhenDisabled: '(k2.[簡易ガス区分] <> 90 OR k2.[簡易ガス区分] IS NULL)',
  },
  {
    key: 'includeKaniGas',
    param: 'includeKaniGas',
    sqlConditionWhenDisabled: '(k2.[簡易ガス区分] <> 1 OR k2.[簡易ガス区分] IS NULL)',
  },
  {
    key: 'includeJyunroUnset',
    param: 'includeJyunroUnset',
    sqlConditionWhenDisabled:
      "(k2.[検針順路コード] IS NOT NULL AND LTRIM(RTRIM(k2.[検針順路コード])) <> '')",
  },
];

export function buildKenshinYoteiFilterClause(): string {
  const optionClauses = KENSHIN_YOTEI_OPTION_SPECS.map(
    (spec) => `      AND (@${spec.param} = 1 OR ${spec.sqlConditionWhenDisabled})`,
  ).join('\n');

  return `
    WHERE k1.[履歴番号] = 0
      ${buildCustomerFilterConditions('k1')}
      AND (@excludeDeleted = 0 OR k1.[削除フラグ] = 0 OR k1.[削除フラグ] IS NULL)
      AND (k2.[供給区分] <> 21)
      AND (k2.[検針区分] <> 90)
      AND (k2.[LPガス取引区分] <= 1)
${optionClauses}
  `;
}

export async function fetchKenshinYotei(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
  options: KenshinYoteiOptions = DEFAULT_KENSHIN_YOTEI_OPTIONS,
): Promise<MasterKenshinYoteiRow[]> {
  validateCustomerExportFilter(filter, { requireKenshinNengetu: true });

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      bindCustomerFilterParams(request, filter);
      for (const spec of KENSHIN_YOTEI_OPTION_SPECS) {
        request.input(spec.param, sql.Bit, options[spec.key] ? 1 : 0);
      }

      const query = `
        SELECT
          k1.[会社コード] AS kaisya_code,
          k1.[地区コード] AS chiku_code,
          k1.[顧客コード] AS kokyaku_code,
          k1.[枝番号] AS eda_bangou,
          k2.[検針順路コード] AS kensin_jyunro
        FROM [dbo].[TA-顧客マスタ01(固有)] AS k1
        INNER JOIN [dbo].[TA-顧客マスタ02(基本)] AS k2
          ON k2.[会社コード] = k1.[会社コード]
          AND k2.[地区コード] = k1.[地区コード]
          AND k2.[顧客コード] = k1.[顧客コード]
          AND k2.[枝番号] = k1.[枝番号]
          AND k2.[履歴番号] = k1.[履歴番号]
        ${buildKenshinYoteiFilterClause()}
        ORDER BY k2.[検針順路コード] ASC, k1.[会社コード] ASC, k1.[地区コード] ASC, k1.[顧客コード] ASC, k1.[枝番号] ASC, k1.[ID] ASC
        OPTION (RECOMPILE)
      `;

      const result = await request.query<SqlServerKenshinYoteiRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToKenshinYotei(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchKenshinKonkai(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
  options: KenshinYoteiOptions = DEFAULT_KENSHIN_YOTEI_OPTIONS,
): Promise<DataKenshinKonkaiRow[]> {
  const yoteiRows = await fetchKenshinYotei(config, filter, options);
  return yoteiRows.map((row, index) => mapKenshinYoteiToKenshinKonkai(row, index));
}

export async function fetchKenshinLease(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
): Promise<MasterKenshinLeaseRow[]> {
  validateCustomerExportFilter(filter, { requireKenshinNengetu: true });
  const bounds = buildKenshinTargetMonthBounds(filter.kenshinNengetu);

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      request.input('monthStartYmd', sql.VarChar(10), bounds.monthStartYmd);
      request.input('monthEndYmd', sql.VarChar(10), bounds.monthEndYmd);

      const query = `
        SELECT
          T1.[会社コード] AS kaisya_code,
          T1.[地区コード] AS chiku_code,
          T1.[顧客コード] AS kokyaku_code,
          T1.[枝番号] AS eda_bangou,
          T1.[明細番号] AS meisai_bangou,
          T2.[商品名(漢字)] AS syouhinmei,
          T1.[金額] AS kingaku,
          T1.[消費税] AS syouhizei
        FROM [dbo].[TA-顧客マスタ07(リース)] AS T1
        INNER JOIN [dbo].[TA-商品マスタ] AS T2
          ON T1.[商品コード] = T2.[商品コード]
        WHERE (T1.[削除フラグ] = 0 OR T1.[削除フラグ] IS NULL)
          AND T1.[履歴番号] = 0
          AND T1.[検針計上フラグ] = 1
          AND (T1.[開始日付] IS NULL OR CONVERT(date, T1.[開始日付]) <= CONVERT(date, @monthEndYmd))
          AND (T1.[終了日付] IS NULL OR CONVERT(date, T1.[終了日付]) >= CONVERT(date, @monthStartYmd))
        ORDER BY T1.[会社コード] ASC, T1.[地区コード] ASC, T1.[顧客コード] ASC, T1.[枝番号] ASC, T1.[明細番号] ASC, T1.[ID] ASC
        OPTION (RECOMPILE)
      `;

      const result = await request.query<SqlServerKenshinLeaseRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToKenshinLease(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchKenshinRyoukinhyou(
  config: DbConnectionConfig,
): Promise<MasterKenshinRyoukinhyouRow[]> {
  try {
    return await withPool(config, async (pool) => {
      const query = `
        SELECT
          [会社コード] AS kaisya_code,
          [支店コード] AS shiten_code,
          [商品コード] AS syouhin_code,
          [料金表番号] AS ryoukin_number,
          [明細番号] AS meisai_number,
          ISNULL(CONVERT(varchar(10), [施行日付開始], 111), '') AS sikou_kaisibi,
          ISNULL(CONVERT(varchar(10), [施行日付終了], 111), '') AS sikou_syuryou,
          [金額端数区分] AS kingaku_hasukubun,
          [金額端数桁位置] AS kingaku_hasuichi,
          [消費税端数区分] AS syouhizei_hasukubun,
          [消費税端数桁位置] AS syouhizei_hasuiti,
          [端数方式] AS hasu_housiki,
          [範囲計算フラグ] AS hanikeisan_flg,
          [基本料金] AS kihon_ryoukin,
          [設備使用料金] AS setubi_siyouryoukin,
          [値引料金] AS nebiki_ryoukin,
          [値引率] AS nebiki_ritu,
          [使用量範囲開始] AS siyouryou_hani_kaisi,
          [使用量範囲終了] AS siyouryou_hani_syuryou,
          [単価] AS tanka,
          [値引単価] AS nebiki_tanak,
          [値引率単価] AS nebiki_ritu_tanka
        FROM [dbo].[TD-料金テーブル]
        WHERE ([削除フラグ] = 0 OR [削除フラグ] IS NULL)
        ORDER BY [会社コード] ASC, [支店コード] ASC, [商品コード] ASC, [料金表番号] ASC, [明細番号] ASC, [ID] ASC
      `;

      const result = await pool.request().query<SqlServerKenshinRyoukinhyouRecord>(query);
      return result.recordset.map((record, index) =>
        mapSqlRecordToKenshinRyoukinhyou(record, index),
      );
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchKenshinKako(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
): Promise<MasterKenshinKakoRow[]> {
  validateCustomerExportFilter(filter, { requireKenshinNengetu: true });
  const bounds = buildKenshinTargetMonthBounds(filter.kenshinNengetu);

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      request.input('cutoffYmd', sql.VarChar(10), bounds.cutoffYmd);

      const query = `
        WITH ranked AS (
          SELECT
            [ID] AS row_id,
            [会社コード] AS kaisya_code,
            [地区コード] AS chiku_code,
            [顧客コード] AS kokyaku_code,
            [枝番号] AS eda_bangou,
            CONVERT(date, [伝票日付]) AS denpyo_date,
            ISNULL(CONVERT(varchar(10), [伝票日付], 111), '') AS hiduke,
            [指針] AS sisin,
            [使用量] AS siyouryou,
            [1日使用量] AS ichinichi_siyouryou,
            ROW_NUMBER() OVER (
              PARTITION BY [会社コード], [地区コード], [顧客コード], [枝番号]
              ORDER BY [伝票日付] DESC, [ID] DESC
            ) AS rn
          FROM [dbo].[TB-検針ジャーナル2(月次)]
          WHERE ([削除フラグ] = 0 OR [削除フラグ] IS NULL)
            AND [履歴番号] = 0
            AND [伝票日付] IS NOT NULL
            AND CONVERT(date, [伝票日付]) < CONVERT(date, @cutoffYmd)
        )
        SELECT
          kaisya_code,
          chiku_code,
          kokyaku_code,
          eda_bangou,
          hiduke,
          sisin,
          siyouryou,
          ichinichi_siyouryou
        FROM ranked
        WHERE rn <= 12
        ORDER BY kaisya_code ASC, chiku_code ASC, kokyaku_code ASC, eda_bangou ASC, denpyo_date ASC, row_id ASC
      `;

      const result = await request.query<SqlServerKenshinKakoRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToKenshinKako(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchKensinUriageMeisai(
  config: DbConnectionConfig,
  filter: CustomerExportFilter,
): Promise<MasterKensinUriageMeisaiRow[]> {
  validateCustomerExportFilter(filter, { requireKenshinNengetu: true });
  const bounds = buildKenshinTargetMonthBounds(filter.kenshinNengetu);

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      request.input('uriageStartYmd', sql.VarChar(10), bounds.uriageStartYmd);
      request.input('uriageEndExclusiveYmd', sql.VarChar(10), bounds.uriageEndExclusiveYmd);

      const query = `
        SELECT
          [会社コード] AS kaisya_code,
          [地区コード] AS chiku_code,
          [顧客コード] AS kokyaku_code,
          [枝番号] AS eda_bangou,
          [明細番号] AS meisai_bangou,
          ISNULL(CONVERT(varchar(10), [伝票日付], 111), '') AS hiduke,
          [商品コード] AS syouhin_code,
          [商品名(漢字)] AS syouhin_mei,
          [金額] AS kingaku,
          [消費税] AS syouhizei,
          [数量] AS suryou,
          [消費税率] AS syouhizeiritu,
          [軽減税率区分] AS keigenzeiritu,
          [入金金額] AS nyukin_kingaku,
          ISNULL(CONVERT(varchar(10), [請求更新日付], 111), '') AS seikyukoushin_hiduke
        FROM [dbo].[TB-売上入金ジャーナル2(月次)]
        WHERE ([削除フラグ] = 0 OR [削除フラグ] IS NULL)
          AND [履歴番号] = 0
          AND [伝票日付] IS NOT NULL
          AND CONVERT(date, [伝票日付]) >= CONVERT(date, @uriageStartYmd)
          AND CONVERT(date, [伝票日付]) < CONVERT(date, @uriageEndExclusiveYmd)
        ORDER BY [会社コード] ASC, [地区コード] ASC, [顧客コード] ASC, [枝番号] ASC, [伝票日付] ASC, [明細番号] ASC, [ID] ASC
      `;

      const result = await request.query<SqlServerKensinUriageMeisaiRecord>(query);
      return result.recordset.map((record, index) =>
        mapSqlRecordToKensinUriageMeisai(record, index),
      );
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchNyukosaki(
  config: DbConnectionConfig,
): Promise<MasterNyukosakiRow[]> {
  try {
    return await withPool(config, async (pool) => {
      const query = `
        SELECT
          [表示コード] AS ukeiresakicd,
          [表示名1] AS ukeiresakimei
        FROM [dbo].[TD-表示テーブル]
        WHERE ([削除フラグ] = 0 OR [削除フラグ] IS NULL)
          AND [使用区分] = 1
          AND [表示区分] = 10
          AND [表示コード] > 0
        ORDER BY [表示コード] ASC, [ID] ASC
      `;

      const result = await pool.request().query<SqlServerNyukosakiRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToNyukosaki(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchSyouhinKokyaku(
  config: DbConnectionConfig,
): Promise<MasterSyouhinKokyakuRow[]> {
  try {
    return await withPool(config, async (pool) => {
      const query = `
        SELECT
          [会社コード] AS kaisya_code,
          [地区コード] AS chiku_code,
          [顧客コード] AS kokyaku_code,
          [枝番号] AS eda_bangou,
          [商品コード] AS syouhincode,
          [更新単価1] AS tanka1,
          [更新単価2] AS tanka2
        FROM [dbo].[TA-顧客マスタ06(単価)]
        WHERE ([削除フラグ] = 0 OR [削除フラグ] IS NULL)
          AND [履歴番号] = 0
        ORDER BY [会社コード] ASC, [地区コード] ASC, [顧客コード] ASC, [枝番号] ASC, [商品コード] ASC, [ID] ASC
      `;

      const result = await pool.request().query<SqlServerSyouhinKokyakuRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToSyouhinKokyaku(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchHaisouYotei(
  config: DbConnectionConfig,
): Promise<MasterHaisouYoteiRow[]> {
  try {
    return await withPool(config, async (pool) => {
      const query = `
        SELECT
          T1.[会社コード] AS kaisya_code,
          T1.[地区コード] AS chiku_code,
          T1.[顧客コード] AS kokyaku_code,
          T1.[枝番号] AS eda_bangou,
          T1.[配送順路コード] AS haisou_jyunro
        FROM [dbo].[TA-顧客マスタ02(基本)] AS T1
        INNER JOIN [dbo].[TA-顧客マスタ01(固有)] AS T2
          ON T1.[会社コード] = T2.[会社コード]
          AND T1.[地区コード] = T2.[地区コード]
          AND T1.[顧客コード] = T2.[顧客コード]
          AND T1.[枝番号] = T2.[枝番号]
        WHERE (T2.[削除フラグ] = 0 OR T2.[削除フラグ] IS NULL)
          AND CONVERT(date, T2.[削除日付]) = CONVERT(date, '9999/12/31')
          AND T1.[履歴番号] = 0
          AND T2.[履歴番号] = 0
          AND (T1.[供給区分] = 10 OR T1.[供給区分] = 21)
        ORDER BY T1.[配送順路コード] ASC, T1.[会社コード] ASC, T1.[地区コード] ASC, T1.[顧客コード] ASC, T1.[枝番号] ASC, T1.[ID] ASC
      `;

      const result = await pool.request().query<SqlServerHaisouYoteiRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToHaisouYotei(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchHaisouYoukiMaster(
  config: DbConnectionConfig,
): Promise<HaisouYoukiMasterRow[]> {
  try {
    return await withPool(config, async (pool) => {
      const query = `
        SELECT
          [容器所有会社] AS youkisyoyukaisya,
          [容器番号] AS youkibangou,
          [バーコード] AS barcode,
          [記号] AS kigou,
          [番号] AS bangou,
          [容量] AS youryou,
          ISNULL(CONVERT(varchar(10), [製造年月], 111), '') AS seizounengetu,
          ISNULL(CONVERT(varchar(10), [最新検査年月], 111), '') AS saishinKensaNengetu,
          ISNULL(CONVERT(varchar(10), [次回検査年月], 111), '') AS jikaiKensaNengetu
        FROM [dbo].[TA-容器マスタ]
        WHERE ([削除フラグ] = 0 OR [削除フラグ] IS NULL)
          AND CONVERT(date, [削除日付]) = CONVERT(date, '9999/12/31')
        ORDER BY [容器所有会社] ASC, [容器番号] ASC, [記号] ASC, [番号] ASC, [ID] ASC
      `;

      const result = await pool.request().query<SqlServerHaisouYoukiMasterRecord>(query);
      return result.recordset.map((record, index) =>
        mapSqlRecordToHaisouYoukiMaster(record, index),
      );
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchHaisouYoukiSetifile(
  config: DbConnectionConfig,
): Promise<HaisouYoukiSetifileRow[]> {
  try {
    return await withPool(config, async (pool) => {
      const query = `
        SELECT
          [会社コード] AS kaisya_code,
          [地区コード] AS chiku_code,
          [顧客コード] AS kokyaku_code,
          [枝番号] AS eda_bangou,
          [明細番号] AS meisaibangou,
          ISNULL(CONVERT(varchar(10), [配送日付], 111), '') AS haisouhiduke,
          [容器番号] AS youkibangou,
          [記号] AS kigou,
          [番号] AS bangou
        FROM [dbo].[TC-容器設置ファイル]
        WHERE ([削除フラグ] = 0 OR [削除フラグ] IS NULL)
        ORDER BY [会社コード] ASC, [地区コード] ASC, [顧客コード] ASC, [枝番号] ASC, [明細番号] ASC, [配送日付] ASC, [ID] ASC
      `;

      const result = await pool.request().query<SqlServerHaisouYoukiSetifileRecord>(query);
      return result.recordset.map((record, index) =>
        mapSqlRecordToHaisouYoukiSetifile(record, index),
      );
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function fetchHaisouHikitori(
  config: DbConnectionConfig,
): Promise<HaisouHikitoriRow[]> {
  try {
    return await withPool(config, async (pool) => {
      const query = `
        SELECT
          [会社コード] AS kaisya_code,
          [地区コード] AS chiku_code,
          [顧客コード] AS kokyaku_code,
          [枝番号] AS eda_bangou,
          [明細番号] AS meisai_no,
          [容器番号] AS youki_bangou,
          0 AS hikitori_flg
        FROM [dbo].[TC-容器設置ファイル]
        WHERE ([削除フラグ] = 0 OR [削除フラグ] IS NULL)
        ORDER BY [会社コード] ASC, [地区コード] ASC, [顧客コード] ASC, [枝番号] ASC, [明細番号] ASC, [ID] ASC
      `;

      const result = await pool.request().query<SqlServerHaisouHikitoriRecord>(query);
      return result.recordset.map((record, index) => mapSqlRecordToHaisouHikitori(record, index));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}
