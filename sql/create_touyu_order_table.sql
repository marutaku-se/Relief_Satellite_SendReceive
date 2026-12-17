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
GO
