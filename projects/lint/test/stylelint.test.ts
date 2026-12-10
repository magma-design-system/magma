// The CSS rules, through Stylelint itself; the ones that read the installed API read the
// fixtures cut from the real data (test/fixtures).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import stylelint from 'stylelint';
import { describe, expect, test } from 'vitest';

import { colorLiterals } from '../src/core/colors.js';
import { lintGuideUrl } from '../src/core/data.js';
import plugins from '../src/stylelint/index.js';
import recommended from '../src/stylelint/recommended.js';
import strict from '../src/stylelint/strict.js';

const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const data = { documentation: path.join(fixtures, 'documentation.json') };
const palette = {
  tokens: path.join(fixtures, 'design-tokens/base.tokens.json'),
  consumption: path.join(fixtures, 'styles/consumption.json'),
};

const lint = async (code: string, rules: Record<string, unknown>) => {
  const { results } = await stylelint.lint({ code, config: { plugins, rules } });
  return results[0]!.warnings.map(({ rule, text, severity }) => ({ rule, text, severity }));
};

describe('colorLiterals', () => {
  test('finds hex words and colour functions that name no token', () => {
    expect(colorLiterals('0 1px 2px rgb(0 0 0 / 0.1), 0 0 0 1px #fff')).toEqual([
      'rgb(0 0 0 / 0.1)',
      '#fff',
    ]);
    expect(colorLiterals('oklch(70% 0.1 200)')).toEqual(['oklch(70% 0.1 200)']);
    expect(colorLiterals('color-mix(in srgb, var(--a), #102030)')).toEqual(['#102030']);
  });

  test('lets roles, keywords and urls through', () => {
    expect(colorLiterals('color-mix(in srgb, var(--magma-text-muted) 50%, transparent)')).toEqual(
      [],
    );
    expect(colorLiterals('rgb(from var(--magma-accent-fg) r g b / 0.4)')).toEqual([]);
    expect(colorLiterals('currentColor transparent inherit')).toEqual([]);
    expect(colorLiterals('url(#fff) var(--x, #fff)')).toEqual([]);
    expect(colorLiterals('#abcde')).toEqual([]);
  });
});

describe('magma/no-raw-color', () => {
  test('rejects a literal, with the shadow ink for a shadow', async () => {
    const warnings = await lint('.a { color: #333; box-shadow: 0 1px 2px rgba(0, 0, 0, 0.2); }', {
      'magma/no-raw-color': true,
    });
    expect(warnings).toHaveLength(2);
    expect(warnings[0]!.text).toMatch(/Unexpected colour literal "#333": paint with a role/);
    expect(warnings[1]!.text).toMatch(
      /color-mix\(in srgb, var\(--magma-shadow-ink\) <N>%, transparent\)/,
    );
  });

  test('lets roles, masks and registrations through', async () => {
    const warnings = await lint(
      [
        '.a { color: var(--magma-text-muted); mask-image: linear-gradient(#000, transparent); }',
        "@property --x { syntax: '<color>'; inherits: true; initial-value: #fff; }",
      ].join('\n'),
      { 'magma/no-raw-color': true },
    );
    expect(warnings).toEqual([]);
  });
});

describe('magma/no-raw-color on the static custom properties', () => {
  test('lets a static one take a colour of its own, not the others', async () => {
    const warnings = await lint(
      'mds-book { --mds-book-spine-color: #123a6b; --mds-book-paper-color: #fff; }',
      { 'magma/no-raw-color': [true, data] },
    );
    expect(warnings.map(({ text }) => text)).toEqual([
      expect.stringMatching(/Unexpected colour literal "#fff"/),
    ]);
  });
});

describe('magma/no-internal-tokens', () => {
  test('rejects an internal custom property, set or read, and names its component', async () => {
    const warnings = await lint(
      [
        '.a { --mds-button-await-duration: 2s; }',
        '.b { color: var(--mds-button-color); margin: var(--mds-chip-icon-color, 0); }',
      ].join('\n'),
      { 'magma/no-internal-tokens': [true, data] },
    );
    expect(warnings.map(({ text }) => text)).toEqual([
      expect.stringMatching(
        /^"--mds-button-await-duration" is an internal custom property of <mds-button>: it may change in any release/,
      ),
      expect.stringMatching(
        /^"--mds-chip-icon-color" is an internal custom property of <mds-chip>/,
      ),
    ]);
  });

  test('reads the classes of @apply, as the templates write them', async () => {
    const warnings = await lint(
      [
        '.a { @apply p-400 dark:![--mds-chip-icon-color:red]; }',
        '.b { @apply [--mds-text-line-clamp:2] bg-(--mds-button-nope); }',
      ].join('\n'),
      { 'magma/no-internal-tokens': [true, data] },
    );
    expect(warnings.map(({ text }) => text)).toEqual([
      expect.stringMatching(
        /^"--mds-chip-icon-color" is an internal custom property of <mds-chip>/,
      ),
      expect.stringMatching(/^"--mds-button-nope" is not a custom property any Magma component/),
    ]);
  });

  test('rejects a name no component documents', async () => {
    const warnings = await lint('.a { --mds-button-nope: 0; }', {
      'magma/no-internal-tokens': [true, data],
    });
    expect(warnings.map(({ text }) => text)).toEqual([
      expect.stringMatching(
        /^"--mds-button-nope" is not a custom property any Magma component promises/,
      ),
    ]);
  });

  test('lets the public ones, static included, and the other custom properties through', async () => {
    const warnings = await lint(
      [
        'mds-button { --mds-button-radius: var(--magma-radius-md); --gap: 4px; }',
        'mds-book { --mds-book-color: #f2a93b; color: var(--mds-text-line-clamp); }',
      ].join('\n'),
      { 'magma/no-internal-tokens': [true, data] },
    );
    expect(warnings).toEqual([]);
  });
});

describe('magma/no-raw-palette-classes', () => {
  test('reads the classes of @apply as the ESLint rule reads a class attribute', async () => {
    const warnings = await lint(
      [
        '.a { @apply p-400 bg-white dark:hover:!text-gray-700/50; }',
        '.b { @apply bg-tone-neutral-03 text-fg-default !important; }',
      ].join('\n'),
      { 'magma/no-raw-palette-classes': [true, palette] },
    );
    expect(warnings.map(({ text }) => text)).toEqual([
      expect.stringMatching(/^bg-white paints with Tailwind's palette/),
      expect.stringMatching(/^dark:hover:!text-gray-700\/50 paints with Tailwind's palette/),
      expect.stringMatching(/^bg-tone-neutral-03 paints with a raw Magma step/),
    ]);
  });

  test('lets the roles, the data colours and the seed through', async () => {
    const warnings = await lint(
      [
        '.a { @apply bg-surface-raised text-fg-muted border-2 text-title-h3; }',
        '.b { @apply bg-label-sky-09 text-brand-maggioli-04 bg-tone-neutral-seed; }',
        '.c { background: white; }',
      ].join('\n'),
      { 'magma/no-raw-palette-classes': [true, palette] },
    );
    expect(warnings).toEqual([]);
  });
});

describe('magma/rhythm-relations', () => {
  test('reads the classes of @apply as the ESLint rule reads a class attribute', async () => {
    const warnings = await lint(
      ['.a { @apply flex gap-300 md:!p-600; }', '.b { @apply gap-200 text-fg-default; }'].join(
        '\n',
      ),
      { 'magma/rhythm-relations': [true, palette] },
    );
    expect(warnings.map(({ text }) => text)).toEqual([
      expect.stringMatching(
        /^gap-300 is a numeric step: .*: gap-inline, between elements side by side/,
      ),
      expect.stringMatching(/^md:!p-600 is a numeric step: .*md:!p-inset, inside a container/),
      expect.stringMatching(/^gap-200 is no step of the rhythm/),
    ]);
  });

  test('lets the relations, no space, a margin and a declaration through', async () => {
    const warnings = await lint(
      [
        '.a { @apply gap-inline p-inset gap-0 mt-600 w-300; }',
        '.b { gap: calc(var(--spacing) * 300); padding: 0; }',
      ].join('\n'),
      { 'magma/rhythm-relations': [true, palette] },
    );
    expect(warnings).toEqual([]);
  });
});

describe('magma/no-color-scheme-override', () => {
  test('rejects a prefers-color-scheme query', async () => {
    const warnings = await lint(
      '@media (prefers-color-scheme: dark) { .a { color: var(--magma-text-muted); } }\n@media (min-width: 40rem) { .b { color: inherit; } }',
      { 'magma/no-color-scheme-override': true },
    );
    expect(warnings.map(({ rule }) => rule)).toEqual(['magma/no-color-scheme-override']);
    expect(warnings[0]!.text).toMatch(/not the mode the user picked in Magma/);
  });
});

test('the recommended preset warns on an internal custom property', async () => {
  const { results } = await stylelint.lint({
    code: '.a { --mds-button-await-duration: 2s; }',
    config: {
      ...recommended,
      rules: {
        ...recommended.rules,
        'magma/no-internal-tokens': [true, { ...data, severity: 'warning' }],
      },
    },
  });
  expect(results[0]!.warnings.map(({ rule, severity }) => `${rule} ${severity}`)).toEqual([
    'magma/no-internal-tokens warning',
  ]);
});

test('the recommended preset warns on a colour and stops on a colour-scheme query', async () => {
  const { results } = await stylelint.lint({
    code: '.a { color: #333; }\n@media (prefers-color-scheme: dark) { .a { color: inherit; } }',
    config: recommended,
  });
  expect(results[0]!.warnings.map(({ rule, severity }) => `${rule} ${severity}`).sort()).toEqual([
    'magma/no-color-scheme-override error',
    'magma/no-raw-color warning',
  ]);
});

test('the recommended preset warns on a palette class, the strict one stops on it', async () => {
  expect(recommended.rules?.['magma/no-raw-palette-classes']).toEqual([
    true,
    { severity: 'warning' },
  ]);
  expect(strict.rules?.['magma/no-raw-palette-classes']).toBe(true);
  const { results } = await stylelint.lint({
    code: '.a { @apply bg-white; }',
    config: {
      ...recommended,
      rules: {
        ...recommended.rules,
        'magma/no-raw-palette-classes': [true, { ...palette, severity: 'warning' }],
      },
    },
  });
  expect(results[0]!.warnings.map(({ rule, severity }) => `${rule} ${severity}`)).toEqual([
    'magma/no-raw-palette-classes warning',
  ]);
});

test('the recommended preset warns on a numeric spacing step, the strict one stops on it', async () => {
  expect(recommended.rules?.['magma/rhythm-relations']).toEqual([true, { severity: 'warning' }]);
  expect(strict.rules?.['magma/rhythm-relations']).toBe(true);
  const { results } = await stylelint.lint({
    code: '.a { @apply gap-300; }',
    config: {
      ...recommended,
      rules: {
        ...recommended.rules,
        'magma/rhythm-relations': [true, { ...palette, severity: 'warning' }],
      },
    },
  });
  expect(results[0]!.warnings.map(({ rule, severity }) => `${rule} ${severity}`)).toEqual([
    'magma/rhythm-relations warning',
  ]);
});

/** The headings of docs/agents/lint.md, as GitHub anchors them. */
const guideAnchors = () =>
  [
    ...readFileSync(
      path.join(path.dirname(fileURLToPath(import.meta.url)), '../../../docs/agents/lint.md'),
      'utf8',
    ).matchAll(/^#+ (.+)$/gm),
  ].map(([, heading]) =>
    heading!
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/ /g, '-'),
  );

test('every rule describes itself and links its section of the guide, as the ESLint ones', () => {
  const anchors = guideAnchors();
  // what createPlugin returns, which the Plugin type of Stylelint does not spell out
  const created = plugins as unknown as Array<{
    ruleName: string;
    rule: { meta: { url: string; description?: string } };
  }>;
  for (const { ruleName, rule } of created) {
    const name = ruleName.replace(/^magma\//, '');
    const { meta } = rule;
    expect(meta.description, name).toMatch(/^[A-Z].+\.$/);
    expect(meta.url, name).toBe(lintGuideUrl(name));
    expect(anchors, name).toContain(name);
  }
});
