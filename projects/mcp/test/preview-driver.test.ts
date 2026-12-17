// The browser driver check of check_setup (#1704). The monorepo has playwright-core, which the
// server finds from magma itself when the project has none; here the resolution is confined to
// the project, so "no driver" can be tested. The finding of the driver is the one of
// render_preview (driversOf of src/render.ts); the test of the range reads it from the
// package.json of the fixture magma, which declares it as the real one does.

import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, test, vi } from 'vitest';

vi.mock('../src/context.js', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/context.js')>()),
  resolvePackage: (context: { root: string }, id: string) => {
    try {
      // NODE_PATH and the folders above the project are not the project
      const file = createRequire(path.join(context.root, 'package.json')).resolve(id);
      return file.startsWith(context.root) ? file : undefined;
    } catch {
      return undefined;
    }
  },
}));

const { checkSetup } = await import('../src/checks.js');
const { context, magma } = await import('./mcp-context.js');

const fake = (name: string, version: string) => ({
  [`node_modules/${name}/package.json`]: JSON.stringify({ name, version, main: 'index.js' }),
  [`node_modules/${name}/index.js`]: 'module.exports = { chromium: {} };',
});

const driverOf = async (files: Record<string, string>) => {
  const root = mkdtempSync(path.join(tmpdir(), 'magma-driver-'));
  for (const [name, text] of Object.entries({ 'package.json': '{}', ...files })) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    writeFileSync(path.join(root, name), text);
  }
  const { checks } = (await checkSetup({ ...context, root }).run({})) as {
    checks: { id: string; ok: boolean; detail: string; guide: string }[];
  };
  return checks.find((check) => check.id === 'preview-driver')!;
};

describe('check_setup: the browser driver of render_preview', () => {
  test('a project with no driver is not ok, with the fix', async () => {
    const check = await driverOf({});
    expect(check.ok).toBe(false);
    expect(check.detail).toContain('npm i -D playwright-core');
    expect(check.detail).toContain('npx playwright install chromium');
    expect(check.guide).toBe('agents/mcp.md');
  });

  test('playwright-core makes it ok, and so does playwright alone', async () => {
    for (const name of ['playwright-core', 'playwright'])
      expect(await driverOf(fake(name, '1.50.0')), name).toMatchObject({
        ok: true,
        detail: `${name} 1.50.0 drives the previews of render_preview.`,
      });
  });

  test('playwright-core is tried before playwright, as render_preview does', async () => {
    const check = await driverOf({
      ...fake('playwright', '1.50.0'),
      ...fake('playwright-core', '1.51.0'),
    });
    expect(check.detail).toMatch(/^playwright-core 1\.51\.0/);
  });

  test('a version below the peer range magma declares is not ok', async () => {
    const range = (
      JSON.parse(readFileSync(path.join(magma, 'package.json'), 'utf8')) as {
        peerDependencies: Record<string, string>;
      }
    ).peerDependencies['playwright-core']!;
    const floor = Number(/^>=(\d+)/.exec(range)![1]);
    expect(floor).toBeGreaterThan(0);
    const below = `${floor - 1}.99.0`;
    expect(await driverOf(fake('playwright-core', below))).toMatchObject({
      ok: false,
      detail: expect.stringContaining(`playwright-core ${below} is outside ${range}`),
    });
  });
});
