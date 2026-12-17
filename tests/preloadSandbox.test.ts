import fs from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('preload sandbox compatibility', () => {
  it('does not contain runtime non-type imports from local modules', async () => {
    const preloadSource = await fs.readFile(
      path.resolve(process.cwd(), 'src/preload/index.ts'),
      'utf8',
    );
    const lines = preloadSource.split(/\r?\n/);
    const runtimeRelativeImports = lines.filter((line) =>
      /^\s*import\s+(?!type\b).+from\s+['"]\./.test(line),
    );
    expect(runtimeRelativeImports).toEqual([]);
  });
});
