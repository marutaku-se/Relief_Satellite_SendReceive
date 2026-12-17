import sql from 'mssql';
import {
  calculateOrderTotalLiters,
  escapeSqlLikePattern,
  formatLocalDateParts,
  formatOrderNumber,
} from '../../shared/touyuOrder';
import type {
  CreateTouyuOrderInput,
  CustomerSearchField,
  CustomerSearchHit,
  DbConnectionConfig,
  TouyuFuelMethod,
  TouyuOrderChannel,
  TouyuOrderRecord,
  TouyuOrderStatus,
  UpdateTouyuOrderInput,
} from '../../shared/types';
import { formatSqlErrorMessage, withPool } from './sqlServerClient';

const ENSURE_TOUYU_ORDER_TABLE_SQL = `
IF OBJECT_ID(N'[dbo].[TB-灯油注文受付]', N'U') IS NULL
BEGIN
  CREATE TABLE [dbo].[TB-灯油注文受付](
    [ID]            [int] IDENTITY(1,1) NOT NULL,
    [受付番号]      [nvarchar](30) NOT NULL,
    [会社コード]    [int] NOT NULL DEFAULT (0),
    [地区コード]    [int] NULL,
    [顧客コード]    [int] NULL,
    [枝番号]        [int] NULL,
    [受付日時]      [datetime] NOT NULL DEFAULT (GETDATE()),
    [受付日付]      [date] NOT NULL,
    [連番]          [int] NOT NULL,
    [受付区分]      [nvarchar](10) NOT NULL DEFAULT (N'電話'),
    [顧客名]        [nvarchar](60) NOT NULL,
    [顧客名カナ]    [nvarchar](60) NULL,
    [電話番号]      [nvarchar](20) NOT NULL,
    [配達先住所]    [nvarchar](120) NOT NULL,
    [配達エリア]    [nvarchar](40) NULL,
    [給油方法]      [nvarchar](20) NOT NULL,
    [目安数量L]     [decimal](10, 1) NULL,
    [指定数量L]     [decimal](10, 1) NULL,
    [ポリ缶サイズL] [int] NULL,
    [ポリ缶本数]    [int] NULL,
    [合計数量L]     [decimal](10, 1) NOT NULL,
    [希望日]        [nvarchar](20) NULL,
    [希望時間帯]    [nvarchar](30) NULL,
    [メモ]          [nvarchar](500) NULL,
    [ステータス]    [nvarchar](20) NOT NULL DEFAULT (N'受付済'),
    [担当車]        [nvarchar](40) NULL,
    [登録日時]      [datetime] NOT NULL DEFAULT (GETDATE()),
    [更新日時]      [datetime] NOT NULL DEFAULT (GETDATE()),
    [削除フラグ]    [bit] NOT NULL DEFAULT (0),
    CONSTRAINT [PK_TB-灯油注文受付] PRIMARY KEY CLUSTERED ([ID] ASC),
    CONSTRAINT [UQ_TB-灯油注文受付_受付番号] UNIQUE NONCLUSTERED ([受付番号] ASC)
  );

  CREATE NONCLUSTERED INDEX [IX_TB-灯油注文受付_会社_受付日付]
    ON [dbo].[TB-灯油注文受付] ([会社コード] ASC, [受付日付] ASC)
    WHERE ([削除フラグ] = 0);
END
`;

const ORDER_SELECT_COLUMNS = `
  [ID] AS id,
  [受付番号] AS orderNumber,
  [会社コード] AS kaisyaCode,
  [地区コード] AS chikuCode,
  [顧客コード] AS kokyakuCode,
  [枝番号] AS edaBangou,
  CONVERT(varchar(16), [受付日時], 120) AS receivedAt,
  CONVERT(varchar(10), [受付日付], 23) AS orderDate,
  [連番] AS seq,
  [受付区分] AS channel,
  [顧客名] AS customerName,
  ISNULL([顧客名カナ], N'') AS customerKana,
  [電話番号] AS phone,
  [配達先住所] AS address,
  ISNULL([配達エリア], N'') AS area,
  [給油方法] AS fuelMethod,
  [目安数量L] AS estimatedLiters,
  [指定数量L] AS specifiedLiters,
  [ポリ缶サイズL] AS polyCanSizeL,
  [ポリ缶本数] AS polyCanCount,
  [合計数量L] AS totalLiters,
  ISNULL([希望日], N'') AS preferredDate,
  ISNULL([希望時間帯], N'') AS preferredTimeSlot,
  ISNULL([メモ], N'') AS memo,
  [ステータス] AS status,
  ISNULL([担当車], N'') AS assignedTruck
`;

const ORDER_INSERTED_COLUMNS = `
  INSERTED.[ID] AS id,
  INSERTED.[受付番号] AS orderNumber,
  INSERTED.[会社コード] AS kaisyaCode,
  INSERTED.[地区コード] AS chikuCode,
  INSERTED.[顧客コード] AS kokyakuCode,
  INSERTED.[枝番号] AS edaBangou,
  CONVERT(varchar(16), INSERTED.[受付日時], 120) AS receivedAt,
  CONVERT(varchar(10), INSERTED.[受付日付], 23) AS orderDate,
  INSERTED.[連番] AS seq,
  INSERTED.[受付区分] AS channel,
  INSERTED.[顧客名] AS customerName,
  ISNULL(INSERTED.[顧客名カナ], N'') AS customerKana,
  INSERTED.[電話番号] AS phone,
  INSERTED.[配達先住所] AS address,
  ISNULL(INSERTED.[配達エリア], N'') AS area,
  INSERTED.[給油方法] AS fuelMethod,
  INSERTED.[目安数量L] AS estimatedLiters,
  INSERTED.[指定数量L] AS specifiedLiters,
  INSERTED.[ポリ缶サイズL] AS polyCanSizeL,
  INSERTED.[ポリ缶本数] AS polyCanCount,
  INSERTED.[合計数量L] AS totalLiters,
  ISNULL(INSERTED.[希望日], N'') AS preferredDate,
  ISNULL(INSERTED.[希望時間帯], N'') AS preferredTimeSlot,
  ISNULL(INSERTED.[メモ], N'') AS memo,
  INSERTED.[ステータス] AS status,
  ISNULL(INSERTED.[担当車], N'') AS assignedTruck
`;

interface RawCustomerSearchRow {
  kaisyaCode: number | null;
  chikuCode: number | null;
  kokyakuCode: number | null;
  edaBangou: number | null;
  kokyakuKanji: string | null;
  kokyakuKana: string | null;
  phone1: string | null;
  phone2: string | null;
  address1: string | null;
  address2: string | null;
  tankCapacityL: number | null;
}

interface RawTouyuOrderRow {
  id: number;
  orderNumber: string;
  kaisyaCode: number;
  chikuCode: number | null;
  kokyakuCode: number | null;
  edaBangou: number | null;
  receivedAt: string;
  orderDate: string;
  seq: number;
  channel: string;
  customerName: string;
  customerKana: string;
  phone: string;
  address: string;
  area: string;
  fuelMethod: string;
  estimatedLiters: number | null;
  specifiedLiters: number | null;
  polyCanSizeL: number | null;
  polyCanCount: number | null;
  totalLiters: number;
  preferredDate: string;
  preferredTimeSlot: string;
  memo: string;
  status: string;
  assignedTruck: string;
}

function mapTouyuOrderRow(row: RawTouyuOrderRow): TouyuOrderRecord {
  const fuelMethod: TouyuFuelMethod =
    row.fuelMethod === 'home_liter' || row.fuelMethod === 'poly' ? row.fuelMethod : 'home_full';
  const channel: TouyuOrderChannel = row.channel === '窓口' ? '窓口' : '電話';
  const status: TouyuOrderStatus =
    row.status === '配達中' || row.status === '完了' ? row.status : '受付済';

  return {
    id: Number(row.id),
    orderNumber: String(row.orderNumber ?? '').trim(),
    kaisyaCode: Number(row.kaisyaCode ?? 0),
    chikuCode: row.chikuCode == null ? null : Number(row.chikuCode),
    kokyakuCode: row.kokyakuCode == null ? null : Number(row.kokyakuCode),
    edaBangou: row.edaBangou == null ? null : Number(row.edaBangou),
    receivedAt: String(row.receivedAt ?? ''),
    orderDate: String(row.orderDate ?? ''),
    seq: Number(row.seq ?? 0),
    channel,
    customerName: String(row.customerName ?? ''),
    customerKana: String(row.customerKana ?? ''),
    phone: String(row.phone ?? ''),
    address: String(row.address ?? ''),
    area: String(row.area ?? ''),
    fuelMethod,
    estimatedLiters: row.estimatedLiters == null ? null : Number(row.estimatedLiters),
    specifiedLiters: row.specifiedLiters == null ? null : Number(row.specifiedLiters),
    polyCanSizeL: row.polyCanSizeL == null ? null : Number(row.polyCanSizeL),
    polyCanCount: row.polyCanCount == null ? null : Number(row.polyCanCount),
    totalLiters: Number(row.totalLiters ?? 0),
    preferredDate: String(row.preferredDate ?? ''),
    preferredTimeSlot: String(row.preferredTimeSlot ?? ''),
    memo: String(row.memo ?? ''),
    status,
    assignedTruck: String(row.assignedTruck ?? ''),
  };
}

async function ensureTouyuOrderTable(pool: sql.ConnectionPool): Promise<void> {
  await pool.request().batch(ENSURE_TOUYU_ORDER_TABLE_SQL);
}

export async function searchCustomersForTouyuOrder(
  config: DbConnectionConfig,
  query: string,
  field: CustomerSearchField,
): Promise<CustomerSearchHit[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    return [];
  }

  const likePattern = `%${escapeSqlLikePattern(trimmed)}%`;
  const digitsOnly = trimmed.replace(/[-\sー－]/g, '');
  const phoneLikePattern = digitsOnly ? `%${escapeSqlLikePattern(digitsOnly)}%` : likePattern;
  const isPureDigits = /^\d+$/.test(trimmed);
  const numericCode = isPureDigits ? Number(trimmed) : null;
  const validIntCode =
    numericCode !== null && Number.isSafeInteger(numericCode) && numericCode >= 0 && numericCode <= 2147483647
      ? numericCode
      : null;

  const codePredicateParts = [
    `CAST(k1.[顧客コード] AS nvarchar(20)) LIKE @like ESCAPE N'\\'`,
    `CONCAT(k1.[会社コード], N'-', k1.[地区コード], N'-', k1.[顧客コード], N'-', k1.[枝番号]) LIKE @like ESCAPE N'\\'`,
  ];
  if (validIntCode !== null) {
    codePredicateParts.unshift(`k1.[顧客コード] = @exactCode`);
  }
  const codePredicate = `(${codePredicateParts.join(' OR ')})`;

  const kanjiPredicate = `ISNULL(k1.[顧客名(漢字)], N'') LIKE @like ESCAPE N'\\'`;
  const kanaPredicate = `ISNULL(k1.[顧客名(カナ)], N'') LIKE @like ESCAPE N'\\'`;
  const phonePredicate = `(
    REPLACE(REPLACE(ISNULL(k1.[電話番号1], N''), N'-', N''), N' ', N'') LIKE @phoneLike ESCAPE N'\\'
    OR REPLACE(REPLACE(ISNULL(k1.[電話番号2], N''), N'-', N''), N' ', N'') LIKE @phoneLike ESCAPE N'\\'
    OR ISNULL(k1.[電話番号1], N'') LIKE @like ESCAPE N'\\'
    OR ISNULL(k1.[電話番号2], N'') LIKE @like ESCAPE N'\\'
  )`;
  const addressPredicate = `(
    ISNULL(k1.[住所1(漢字)], N'') LIKE @like ESCAPE N'\\'
    OR ISNULL(k1.[住所2(漢字)], N'') LIKE @like ESCAPE N'\\'
    OR (ISNULL(k1.[住所1(漢字)], N'') + ISNULL(k1.[住所2(漢字)], N'')) LIKE @like ESCAPE N'\\'
  )`;

  let fieldPredicate: string;
  switch (field) {
    case 'code':
      fieldPredicate = codePredicate;
      break;
    case 'kanji':
      fieldPredicate = kanjiPredicate;
      break;
    case 'kana':
      fieldPredicate = kanaPredicate;
      break;
    case 'phone':
      fieldPredicate = phonePredicate;
      break;
    case 'address':
      fieldPredicate = addressPredicate;
      break;
    case 'all':
    default:
      fieldPredicate = `(${[
        codePredicate,
        kanjiPredicate,
        kanaPredicate,
        phonePredicate,
        addressPredicate,
      ].join(' OR ')})`;
      break;
  }

  const sqlQuery = `
    SELECT TOP (30)
      k1.[会社コード] AS kaisyaCode,
      k1.[地区コード] AS chikuCode,
      k1.[顧客コード] AS kokyakuCode,
      k1.[枝番号] AS edaBangou,
      ISNULL(k1.[顧客名(漢字)], N'') AS kokyakuKanji,
      ISNULL(k1.[顧客名(カナ)], N'') AS kokyakuKana,
      ISNULL(k1.[電話番号1], N'') AS phone1,
      ISNULL(k1.[電話番号2], N'') AS phone2,
      ISNULL(k1.[住所1(漢字)], N'') AS address1,
      ISNULL(k1.[住所2(漢字)], N'') AS address2,
      k2.[灯油タンク容量] AS tankCapacityL
    FROM [dbo].[TA-顧客マスタ01(固有)] AS k1
    LEFT JOIN [dbo].[TA-顧客マスタ02(基本)] AS k2
      ON k1.[会社コード] = k2.[会社コード]
     AND k1.[地区コード] = k2.[地区コード]
     AND k1.[顧客コード] = k2.[顧客コード]
     AND k1.[枝番号] = k2.[枝番号]
     AND k2.[履歴番号] = 0
    WHERE (k1.[削除フラグ] = 0 OR k1.[削除フラグ] IS NULL)
      AND k1.[履歴番号] = 0
      AND ${fieldPredicate}
    ORDER BY k1.[会社コード], k1.[地区コード], k1.[顧客コード], k1.[枝番号]
    OPTION (RECOMPILE)
  `;

  try {
    return await withPool(config, async (pool) => {
      const request = pool.request();
      request.input('like', sql.NVarChar(120), likePattern);
      request.input('phoneLike', sql.NVarChar(120), phoneLikePattern);
      if (validIntCode !== null) {
        request.input('exactCode', sql.Int, validIntCode);
      }
      const result = await request.query<RawCustomerSearchRow>(sqlQuery);
      return result.recordset.map((row) => ({
        kaisyaCode: Number(row.kaisyaCode ?? 0),
        chikuCode: Number(row.chikuCode ?? 0),
        kokyakuCode: Number(row.kokyakuCode ?? 0),
        edaBangou: Number(row.edaBangou ?? 0),
        kokyakuKanji: String(row.kokyakuKanji ?? '').trim(),
        kokyakuKana: String(row.kokyakuKana ?? '').trim(),
        phone1: String(row.phone1 ?? '').trim(),
        phone2: String(row.phone2 ?? '').trim(),
        address1: String(row.address1 ?? '').trim(),
        address2: String(row.address2 ?? '').trim(),
        tankCapacityL: row.tankCapacityL == null ? null : Number(row.tankCapacityL),
      }));
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function listTouyuOrders(config: DbConnectionConfig): Promise<TouyuOrderRecord[]> {
  const { isoDate } = formatLocalDateParts(new Date());
  try {
    return await withPool(config, async (pool) => {
      await ensureTouyuOrderTable(pool);
      const request = pool.request();
      request.input('todayIso', sql.VarChar(10), isoDate);
      const result = await request.query<RawTouyuOrderRow>(`
        SELECT ${ORDER_SELECT_COLUMNS}
        FROM [dbo].[TB-灯油注文受付]
        WHERE [削除フラグ] = 0
          AND [受付日付] = CAST(@todayIso AS date)
        ORDER BY [ID] DESC
      `);
      return result.recordset.map(mapTouyuOrderRow);
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function createTouyuOrder(
  config: DbConnectionConfig,
  input: CreateTouyuOrderInput,
): Promise<TouyuOrderRecord> {
  const customerName = input.customerName.trim();
  const phone = input.phone.trim();
  const address = input.address.trim();

  if (!customerName) {
    throw new Error('顧客名を入力してください。');
  }
  if (!phone) {
    throw new Error('電話番号を入力してください。');
  }
  if (!address) {
    throw new Error('配達先住所を入力してください。');
  }

  const totalLiters = calculateOrderTotalLiters({
    fuelMethod: input.fuelMethod,
    estimatedLiters: input.estimatedLiters,
    specifiedLiters: input.specifiedLiters,
    polyCanSizeL: input.polyCanSizeL,
    polyCanCount: input.polyCanCount,
  });

  if (totalLiters <= 0) {
    throw new Error('給油数量は 0 より大きい値を入力してください。');
  }

  const kaisyaCode = Math.max(0, Math.trunc(Number(input.kaisyaCode) || 0));
  const { ymd, isoDate } = formatLocalDateParts(new Date());

  try {
    return await withPool(config, async (pool) => {
      await ensureTouyuOrderTable(pool);
      const tx = new sql.Transaction(pool);
      await tx.begin();
      try {
        const seqReq = new sql.Request(tx);
        seqReq.input('kaisyaCode', sql.Int, kaisyaCode);
        seqReq.input('orderDate', sql.VarChar(10), isoDate);
        const seqRes = await seqReq.query<{ nextSeq: number }>(`
          SELECT ISNULL(MAX([連番]), 0) + 1 AS nextSeq
          FROM [dbo].[TB-灯油注文受付] WITH (UPDLOCK, HOLDLOCK)
          WHERE [会社コード] = @kaisyaCode
            AND [受付日付] = CAST(@orderDate AS date)
        `);
        const nextSeq = Number(seqRes.recordset[0]?.nextSeq ?? 1);
        const orderNumber = formatOrderNumber(kaisyaCode, ymd, nextSeq);

        const insReq = new sql.Request(tx);
        insReq.input('orderNumber', sql.NVarChar(30), orderNumber);
        insReq.input('kaisyaCode', sql.Int, kaisyaCode);
        insReq.input('chikuCode', sql.Int, input.chikuCode);
        insReq.input('kokyakuCode', sql.Int, input.kokyakuCode);
        insReq.input('edaBangou', sql.Int, input.edaBangou);
        insReq.input('orderDate', sql.VarChar(10), isoDate);
        insReq.input('seq', sql.Int, nextSeq);
        insReq.input('channel', sql.NVarChar(10), input.channel);
        insReq.input('customerName', sql.NVarChar(60), customerName);
        insReq.input('customerKana', sql.NVarChar(60), input.customerKana.trim() || null);
        insReq.input('phone', sql.NVarChar(20), phone);
        insReq.input('address', sql.NVarChar(120), address);
        insReq.input('area', sql.NVarChar(40), input.area.trim() || null);
        insReq.input('fuelMethod', sql.NVarChar(20), input.fuelMethod);
        insReq.input(
          'estimatedLiters',
          sql.Decimal(10, 1),
          input.fuelMethod === 'home_full' ? totalLiters : null,
        );
        insReq.input(
          'specifiedLiters',
          sql.Decimal(10, 1),
          input.fuelMethod === 'home_liter' ? totalLiters : null,
        );
        insReq.input(
          'polyCanSizeL',
          sql.Int,
          input.fuelMethod === 'poly' ? input.polyCanSizeL : null,
        );
        insReq.input(
          'polyCanCount',
          sql.Int,
          input.fuelMethod === 'poly' ? input.polyCanCount : null,
        );
        insReq.input('totalLiters', sql.Decimal(10, 1), totalLiters);
        insReq.input('preferredDate', sql.NVarChar(20), input.preferredDate.trim() || null);
        insReq.input('preferredTimeSlot', sql.NVarChar(30), input.preferredTimeSlot.trim() || null);
        insReq.input('memo', sql.NVarChar(500), input.memo.trim() || null);

        const insRes = await insReq.query<RawTouyuOrderRow>(`
          INSERT INTO [dbo].[TB-灯油注文受付] (
            [受付番号], [会社コード], [地区コード], [顧客コード], [枝番号],
            [受付日付], [連番], [受付区分], [顧客名], [顧客名カナ],
            [電話番号], [配達先住所], [配達エリア], [給油方法],
            [目安数量L], [指定数量L], [ポリ缶サイズL], [ポリ缶本数], [合計数量L],
            [希望日], [希望時間帯], [メモ], [ステータス], [担当車]
          )
          OUTPUT ${ORDER_INSERTED_COLUMNS}
          VALUES (
            @orderNumber, @kaisyaCode, @chikuCode, @kokyakuCode, @edaBangou,
            CAST(@orderDate AS date), @seq, @channel, @customerName, @customerKana,
            @phone, @address, @area, @fuelMethod,
            @estimatedLiters, @specifiedLiters, @polyCanSizeL, @polyCanCount, @totalLiters,
            @preferredDate, @preferredTimeSlot, @memo, N'受付済', NULL
          )
        `);

        const inserted = insRes.recordset[0];
        if (!inserted) {
          throw new Error('注文の登録結果を取得できませんでした。');
        }
        await tx.commit();
        return mapTouyuOrderRow(inserted);
      } catch (innerError) {
        await tx.rollback().catch(() => undefined);
        throw innerError;
      }
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function updateTouyuOrder(
  config: DbConnectionConfig,
  input: UpdateTouyuOrderInput,
): Promise<TouyuOrderRecord> {
  const setClauses: string[] = ['[更新日時] = GETDATE()'];
  if (input.status !== undefined) {
    setClauses.push('[ステータス] = @status');
  }
  if (input.assignedTruck !== undefined) {
    setClauses.push('[担当車] = @assignedTruck');
  }

  try {
    return await withPool(config, async (pool) => {
      await ensureTouyuOrderTable(pool);
      const request = pool.request();
      request.input('id', sql.Int, input.id);
      if (input.status !== undefined) {
        request.input('status', sql.NVarChar(20), input.status);
      }
      if (input.assignedTruck !== undefined) {
        request.input('assignedTruck', sql.NVarChar(40), input.assignedTruck.trim() || null);
      }
      const result = await request.query<RawTouyuOrderRow>(`
        UPDATE [dbo].[TB-灯油注文受付]
        SET ${setClauses.join(', ')}
        OUTPUT ${ORDER_INSERTED_COLUMNS}
        WHERE [ID] = @id
          AND [削除フラグ] = 0
      `);
      const updated = result.recordset[0];
      if (!updated) {
        throw new Error('更新対象の注文データが見つかりませんでした。');
      }
      return mapTouyuOrderRow(updated);
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}

export async function deleteTouyuOrder(config: DbConnectionConfig, id: number): Promise<void> {
  try {
    await withPool(config, async (pool) => {
      await ensureTouyuOrderTable(pool);
      const request = pool.request();
      request.input('id', sql.Int, id);
      const result = await request.query(`
        UPDATE [dbo].[TB-灯油注文受付]
        SET [削除フラグ] = 1,
            [更新日時] = GETDATE()
        WHERE [ID] = @id
          AND [削除フラグ] = 0
      `);
      if ((result.rowsAffected[0] ?? 0) === 0) {
        throw new Error('削除対象の注文データが見つかりませんでした。');
      }
    });
  } catch (error) {
    throw new Error(formatSqlErrorMessage(error));
  }
}
