// What the rules read from the installed packages, on fixtures cut from the real data.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vitest';

import {
  loadComponents,
  loadPalette,
  loadRhythm,
  loadStyles,
  locate,
  propInfo,
} from '../src/core/data.js';

const fixtures = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const settings = {
  root: fixtures,
  documentation: 'documentation.json',
  tokens: 'design-tokens/base.tokens.json',
  consumption: 'styles/consumption.json',
};

describe('propInfo', () => {
  test('a union of literals is closed, a string or a number open', () => {
    expect(
      propInfo({
        name: 'tone',
        attr: 'tone',
        values: [
          { value: 'box', type: 'string' },
          { value: 'weak', type: 'string' },
          { type: 'undefined' },
        ],
      }),
    ).toEqual({ name: 'tone', attr: 'tone', boolean: false, values: ['box', 'weak'] });
    expect(
      propInfo({ name: 'label', values: [{ type: 'string' }, { type: 'undefined' }] }),
    ).toEqual({
      name: 'label',
      boolean: false,
    });
    expect(
      propInfo({ name: 'size', values: [{ value: 'sm', type: 'string' }, { type: 'string' }] })
        .values,
    ).toBeUndefined();
    expect(propInfo({ name: 'disabled', values: [{ type: 'boolean' }] }).boolean).toBe(true);
    // a boolean next to literals keeps them (#1396): bare is true, a value one of them
    expect(
      propInfo({
        name: 'current',
        values: [
          { value: 'page', type: 'string' },
          { value: 'section', type: 'string' },
          { type: 'boolean' },
          { type: 'undefined' },
        ],
      }),
    ).toEqual({ name: 'current', boolean: true, values: ['page', 'section'] });
  });

  test('a prop the component changes itself is mutable; a number says so', () => {
    expect(
      propInfo({ name: 'opened', mutable: true, values: [{ type: 'boolean' }] }),
    ).toMatchObject({ boolean: true, mutable: true });
    expect(propInfo({ name: 'label', mutable: false })).not.toHaveProperty('mutable');
    expect(propInfo({ name: 'duration', values: [{ type: 'number' }] })).toMatchObject({
      number: true,
    });
  });

  test('a deprecated prop keeps its @deprecated text, on one line', () => {
    expect(
      propInfo({ name: 'async', deprecation: 'Set `async` on the items.\nGoes in the next major.' })
        .deprecation,
    ).toBe('Set `async` on the items. Goes in the next major.');
    expect(propInfo({ name: 'label' })).not.toHaveProperty('deprecation');
  });
});

test('the components answer by prop name and by attribute', () => {
  const button = loadComponents(settings).get('mds-button');
  expect(button?.defaultSlot).toBe(true);
  expect(button?.props.get('disabled')?.boolean).toBe(true);
  expect(button?.props.get('variant')?.values).toContain('primary');
  expect(loadComponents(settings).get('mds-input')?.defaultSlot).toBe(false);
});

test('the raw palette keys leave out label, brand, the seed and the roles', () => {
  const { rawKeys, colorUtilities } = loadPalette(settings);
  for (const key of ['tone-neutral-03', 'status-error-04', 'surface-neutral-default'])
    expect(rawKeys.has(key)).toBe(true);
  for (const key of [
    'label-sky-09',
    'brand-maggioli-04',
    'tone-neutral-seed',
    'surface-raised',
    'fg-muted',
  ])
    expect(rawKeys.has(key)).toBe(false);
  expect(colorUtilities).toContain('bg');
  // longest first, so `border-t` wins over `border`
  expect(colorUtilities.indexOf('border-t')).toBeLessThan(colorUtilities.indexOf('border'));
});

test('the custom properties carry their contract, and a public one wins across components', () => {
  const styles = loadStyles(settings);
  expect(styles.get('--mds-button-radius')).toEqual({
    name: '--mds-button-radius',
    tags: ['mds-button'],
    visibility: 'public',
    static: false,
  });
  expect(styles.get('--mds-book-spine-color')).toMatchObject({
    visibility: 'public',
    static: true,
  });
  expect(styles.get('--mds-button-await-duration')?.visibility).toBe('internal');
  expect(styles.has('--mds-button-nope')).toBe(false);
});

describe('loadRhythm', () => {
  test('each relation with its step, the length of its token over the spacing multiplier', () => {
    const { relations } = loadRhythm(settings);
    expect(relations.map(({ id, step }) => `${id} ${step}`)).toEqual([
      'inline 300',
      'title-content 300',
      'label-control 300',
      'between-containers 400',
      'between-fields 600',
      'content-actions 600',
      'inset 600',
      'between-groups 1000',
      'between-sections 1600',
    ]);
  });

  test('what each relation is for, from its description, without its id and its class', () => {
    const inline = loadRhythm(settings).relations.find(({ id }) => id === 'inline');
    expect(inline?.means).toBe('between elements side by side, such as the actions of a row');
  });

  test('the utilities of a gap, of the space between children and of a padding, no other', () => {
    const { utilities } = loadRhythm(settings);
    for (const root of ['gap', 'gap-x', 'gap-y', 'space-x', 'space-y', 'p', 'px', 'pt', 'pbe'])
      expect(utilities.has(root), root).toBe(true);
    // a margin (the choice of 2026-11-30), a bleed, where a scroll stops, a size
    for (const root of ['m', 'mt', '-space-x', '-mx', 'scroll-p', 'w', 'inset', 'size'])
      expect(utilities.has(root), root).toBe(false);
  });
});

const built = {
  tokens: path.join(fixtures, '../../../design-tokens/dist/dtcg/base.tokens.json'),
  consumption: path.join(fixtures, '../../../styles/dist/tailwind/consumption.json'),
};

test.skipIf(!Object.values(built).every((file) => existsSync(file)))(
  'every relation of the built data has a step equal to the size it names, and its meaning',
  () => {
    const { relations, utilities } = loadRhythm(built);
    expect(relations.length).toBeGreaterThan(0);
    expect(utilities.has('gap')).toBe(true);
    const base = JSON.parse(readFileSync(built.tokens, 'utf8')) as {
      magma: { rhythm: Record<string, { $value: unknown }> };
    };
    // every relation of the tokens is a class and has a step: none is left out of the rule
    expect(relations.map(({ id }) => id)).toEqual(
      Object.keys(base.magma.rhythm).filter((key) => !key.startsWith('$')),
    );
    for (const { id, step, means } of relations) {
      // `{size.300}` is the step 300 of the spacing, the class gap-300
      expect(base.magma.rhythm[id]!.$value, id).toBe(`{size.${step}}`);
      expect(means, id).toMatch(/^[a-z]/);
      expect(means, id).not.toMatch(/rhythm\/|\(/);
    }
  },
);

test('a setting that names a missing file says so', () => {
  expect(() => locate('documentation', { root: fixtures, documentation: 'missing.json' })).toThrow(
    /The "documentation" setting of the Magma lint names .*missing\.json, which does not exist/,
  );
});
