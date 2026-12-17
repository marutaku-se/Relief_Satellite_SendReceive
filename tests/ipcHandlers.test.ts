import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { IPC_CHANNELS } from '../src/shared/ipc';

describe('ipcHandlers registration', () => {
  it('registers every IPC_CHANNELS key exactly once without duplicate handlers', async () => {
    const filePath = path.resolve(__dirname, '../src/main/ipcHandlers.ts');
    const source = await fs.readFile(filePath, 'utf8');

    const matches = Array.from(
      source.matchAll(/ipcMain\.handle\(\s*IPC_CHANNELS\.([A-Z0-9_]+)/g),
      (m) => m[1],
    );

    const duplicates = matches.filter((key, index) => matches.indexOf(key) !== index);
    expect(duplicates).toEqual([]);

    const definedKeys = Object.keys(IPC_CHANNELS).sort();
    expect([...new Set(matches)].sort()).toEqual(definedKeys);
  });
});
