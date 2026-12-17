import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import type {
  MasterKensinKaisyaCommentRow,
  MasterKensinRyoukinCommentRow,
} from '../../shared/types';
import {
  type RawKenshinCommentRecord,
  mapRecordToKensinKaisyaComment,
  mapRecordToKensinRyoukinComment,
} from '../export/kenshinCommentMapper';

const execFileAsync = promisify(execFile);

export interface MdbCommentsData {
  kaisyaComments: MasterKensinKaisyaCommentRow[];
  ryoukinComments: MasterKensinRyoukinCommentRow[];
}

interface RawMdbCommentsPayload {
  kaisyaComments?: RawKenshinCommentRecord | RawKenshinCommentRecord[] | null;
  ryoukinComments?: RawKenshinCommentRecord | RawKenshinCommentRecord[] | null;
}

const READ_MDB_POWERSHELL_SCRIPT = `
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

Add-Type -AssemblyName System.Data

$mdbPath = $env:RELIEFA_MDB_PATH
if ([string]::IsNullOrWhiteSpace($mdbPath)) {
  throw 'MDB file path is empty.'
}

function Read-CommentTable {
  param(
    [System.Data.OleDb.OleDbConnection]$Conn,
    [string]$TableName,
    [string[]]$CodeCandidates
  )

  $tables = $Conn.GetSchema('Tables')
  $found = $false
  foreach ($r in $tables.Rows) {
    if ([string]$r['TABLE_NAME'] -eq $TableName) {
      $found = $true
      break
    }
  }
  if (-not $found) {
    return @()
  }

  $cmd = $Conn.CreateCommand()
  $cmd.CommandText = "SELECT * FROM [$TableName]"
  $adapter = New-Object System.Data.OleDb.OleDbDataAdapter($cmd)
  $dt = New-Object System.Data.DataTable
  [void]$adapter.Fill($dt)

  $codeCol = $null
  foreach ($candidate in $CodeCandidates) {
    if ($dt.Columns.Contains($candidate)) {
      $codeCol = $candidate
      break
    }
  }

  $rows = New-Object System.Collections.ArrayList
  foreach ($dr in $dt.Rows) {
    $codeVal = ''
    if ($null -ne $codeCol) {
      $rawCode = $dr[$codeCol]
      if ($null -ne $rawCode -and -not ($rawCode -is [DBNull])) {
        $codeVal = [string]$rawCode
      }
    }

    $c1 = ''
    if ($dt.Columns.Contains('コメント1') -and -not ($dr['コメント1'] -is [DBNull])) {
      $c1 = [string]$dr['コメント1']
    }
    $c2 = ''
    if ($dt.Columns.Contains('コメント2') -and -not ($dr['コメント2'] -is [DBNull])) {
      $c2 = [string]$dr['コメント2']
    }
    $c3 = ''
    if ($dt.Columns.Contains('コメント3') -and -not ($dr['コメント3'] -is [DBNull])) {
      $c3 = [string]$dr['コメント3']
    }

    [void]$rows.Add([ordered]@{
      code = $codeVal
      comment1 = $c1
      comment2 = $c2
      comment3 = $c3
    })
  }

  $adapter.Dispose()
  $cmd.Dispose()
  return ,$rows.ToArray()
}

$connStr = "Provider=Microsoft.Jet.OLEDB.4.0;Data Source=$mdbPath;Mode=Read;Persist Security Info=False;"
$conn = New-Object System.Data.OleDb.OleDbConnection($connStr)
try {
  $conn.Open()
  $kaisya = Read-CommentTable -Conn $conn -TableName 'THT-検針コメント(お知らせ)' -CodeCandidates @('コード', '会社コード')
  $ryoukin = Read-CommentTable -Conn $conn -TableName 'THT-検針コメント' -CodeCandidates @('料金表コード', '会社コード')
  $payload = [ordered]@{
    kaisyaComments = @($kaisya)
    ryoukinComments = @($ryoukin)
  }
  $payload | ConvertTo-Json -Compress -Depth 4
} finally {
  if ($conn.State -ne [System.Data.ConnectionState]::Closed) {
    $conn.Close()
  }
  $conn.Dispose()
}
`;

function normalizeRawRecordList(
  value: RawKenshinCommentRecord | RawKenshinCommentRecord[] | null | undefined,
): RawKenshinCommentRecord[] {
  if (!value) {
    return [];
  }
  return Array.isArray(value) ? value : [value];
}

/**
 * 32bit PowerShell (OLEDB) の JSON 出力を正規化・コード昇順ソートして行データへ変換する。
 */
export function parseMdbCommentsPayload(jsonText: string): MdbCommentsData {
  const trimmed = jsonText.trim();
  if (!trimmed) {
    return { kaisyaComments: [], ryoukinComments: [] };
  }

  let parsed: RawMdbCommentsPayload;
  try {
    parsed = JSON.parse(trimmed) as RawMdbCommentsPayload;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`HHT.MDB 出力 JSON の解析に失敗しました: ${message}`);
  }

  const kaisyaComments = normalizeRawRecordList(parsed.kaisyaComments)
    .map((record, index) => mapRecordToKensinKaisyaComment(record, index))
    .sort((a, b) => a.kaisya_code - b.kaisya_code)
    .map((row, index) => ({ ...row, id: index + 1 }));

  const ryoukinComments = normalizeRawRecordList(parsed.ryoukinComments)
    .map((record, index) => mapRecordToKensinRyoukinComment(record, index))
    .sort((a, b) => a.ryoukin_code - b.ryoukin_code)
    .map((row, index) => ({ ...row, id: index + 1 }));

  return { kaisyaComments, ryoukinComments };
}

function getSysWow64PowerShellPath(): string {
  const systemRoot = process.env.SystemRoot || 'C:\\Windows';
  return path.join(systemRoot, 'SysWOW64', 'WindowsPowerShell', 'v1.0', 'powershell.exe');
}

/**
 * HHT.MDB から会社コメント・料金コメントを読み取る。
 * mdbPath が空（未指定）の場合はエラーにせず 0件の結果を返す。
 */
export async function readHhtMdbComments(
  mdbPath: string | null | undefined,
): Promise<MdbCommentsData> {
  const trimmedPath = (mdbPath ?? '').trim();
  if (!trimmedPath) {
    return { kaisyaComments: [], ryoukinComments: [] };
  }

  try {
    await fs.access(trimmedPath);
  } catch {
    throw new Error(`指定された HHT.MDB ファイルが見つかりません: ${trimmedPath}`);
  }

  const psExe = getSysWow64PowerShellPath();
  const encodedCommand = Buffer.from(READ_MDB_POWERSHELL_SCRIPT, 'utf16le').toString('base64');

  try {
    const { stdout } = await execFileAsync(
      psExe,
      ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-EncodedCommand', encodedCommand],
      {
        env: { ...process.env, RELIEFA_MDB_PATH: trimmedPath },
        maxBuffer: 32 * 1024 * 1024,
        timeout: 30000,
        windowsHide: true,
      },
    );
    return parseMdbCommentsPayload(stdout);
  } catch (error) {
    const errWithStderr = error as { stderr?: string; message?: string };
    const detail = errWithStderr.stderr?.trim() || errWithStderr.message || String(error);
    throw new Error(`HHT.MDB の読み込みに失敗しました: ${detail}`);
  }
}

export async function fetchKensinKaisyaComment(
  mdbPath: string | null | undefined,
): Promise<MasterKensinKaisyaCommentRow[]> {
  const data = await readHhtMdbComments(mdbPath);
  return data.kaisyaComments;
}

export async function fetchKensinRyoukinComment(
  mdbPath: string | null | undefined,
): Promise<MasterKensinRyoukinCommentRow[]> {
  const data = await readHhtMdbComments(mdbPath);
  return data.ryoukinComments;
}
