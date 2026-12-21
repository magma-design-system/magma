/**
 * The density of the components (#691): every space of a component sheet is multiplied by
 * the multiplier of its group, `--magma-density-container`, `-control` or `-marker`, which a
 * theme, a product or a region of the page sets from outside, 1 by default. The group of a
 * component is its `@density` (agent-docs-lib, DENSITY_GROUPS); this file decides which
 * declarations of its sheets scale, and writes them so that at 1 not a pixel moves:
 *
 *   padding: --spacing(400);
 *   padding: calc(--spacing(400) * var(--magma-density-control));
 *
 * The rhythm relations follow the group of what they separate (decision 3 of #691,
 * RHYTHM_GROUPS), whatever the group of the component that uses them. The rewrite is
 * idempotent: a space already multiplied by its group is left as it is, one multiplied by
 * another group, or one that stays, is put right, so running it again changes nothing on
 * a sheet that follows its group, on main or on the branch of Magma 3, and moves the sheets
 * of a component that changed group; `nx run stencil:check.density` is the same rewrite that
 * fails instead of writing. docs/agents/patterns/density.md says the rules in
 * words; projects/stencil/SPEC.md, "Density", says how a sheet is written.
 */
import postcss, { type AtRule, type ChildNode, type Declaration, type Rule } from 'postcss';
import { DENSITY_GROUPS, type DensityGroup } from './agent-docs-lib';

/** A group that scales: every group but `none`. */
export type ScalingGroup = Exclude<DensityGroup, 'none'>;

/**
 * The group of each relation of the rhythm (#691, decision 3): the one of what it
 * separates, as design-tokens' role.json gives it (rhythm, `density`), which the Tailwind
 * bridges of the rhythm read too; the spec holds the two equal.
 */
export const RHYTHM_GROUPS: Readonly<Record<string, ScalingGroup>> = {
  inset: 'container',
  'title-content': 'container',
  'content-actions': 'container',
  'between-containers': 'container',
  'between-groups': 'container',
  'between-sections': 'container',
  'between-fields': 'control',
  'label-control': 'control',
  inline: 'control',
  'between-markers': 'marker',
};

/**
 * The multiplier of a group, read bare: the build writes its fallback, 1, from globals.css, as
 * for every `--magma-*` token (projects/stencil/SPEC.md, "Reading a `--magma-*` token").
 */
export const densityVar = (group: ScalingGroup): string => `var(--magma-density-${group})`;

/**
 * The radius of each group (#691, decision 5): `--magma-radius-container`, `-control` and
 * `-marker`, which a theme sets and Magma does not declare. A component reads one with its
 * own step as fallback, so unset it keeps its own radius. Being declared nowhere, they are
 * the names the checks of the token layer accept without a declaration: check-dangling-tokens
 * on the sheets, check-usage-docs on the docs that show a theme setting them.
 */
export const RADIUS_ROLES: ReadonlySet<string> = new Set(
  DENSITY_GROUPS.filter((g) => g !== 'none').map((g) => `--magma-radius-${g}`),
);

/**
 * Below one step of the spacing (100, 4px at the standard density) a value is a hairline:
 * the width of a border or of a ring, the nudge of an optical alignment. It stays.
 */
export const HAIRLINE = 100;

/**
 * The properties that stay at every density: the strokes (borders, outlines, rings,
 * underlines), the shadows and the filters (the depth, #691 decision 6), the radii (a
 * theme sets them per group, #691 decision 5) and the type (a density never touches the
 * text). `border-spacing` is a space, not a border.
 */
const STAYING_PROPERTY =
  /^(border(?!-spacing)|outline|box-shadow|text-shadow|filter|backdrop-filter|font|line-height|letter-spacing|word-spacing|text-decoration|text-underline|stroke|-webkit-text-stroke|perspective|scrollbar)/;

/** The same for a custom property, by the words of its name. */
const STAYING_CUSTOM =
  /(radius|shadow|blur|border|outline|ring|underline|scrollbar|stroke|thickness|perspective|filter|spread|font|line-height|leading|tracking|icon-size)/;

/** The properties that size a box: an icon sized by them follows the text, and stays. */
const BOX_SIZE =
  /^(width|height|inline-size|block-size|min-width|min-height|max-width|max-height|min-inline-size|min-block-size|max-inline-size|max-block-size|size|inset)$/;

/** A selector that sizes an icon: `.icon`, `.label-icon`, `mds-icon`, `::part(icon)`; not
 * `.icon-area` (the room around it, which scales) nor `[icon]` (a host that shows one). */
const ICON = /(?<![[\w-])icon\b(?!-)|-icon\b(?!-)/;

/** The widths of a layout, the domain of the widths (rhythm.md, "Not here"): they stay. */
const LAYOUT_WIDTH = /^(min-width|max-width|min-inline-size|max-inline-size)$|-(min|max)-width$/;

const NOTE = /\/\*\s*density:\s*([a-z-]+)\s*\*\//;

/** What a declaration of a sheet is for the density, and why. */
export type Verdict =
  { kind: 'scale'; group: ScalingGroup } | { kind: 'stay'; reason: string } | { kind: 'manual' };

/** The values a `/* density: <x> *\/` note may take, after a declaration on its line. */
export const NOTES = [...DENSITY_GROUPS, 'manual'] as const;

/** The note written after a declaration, on its line, or inside its value. */
export function noteOf(decl: Declaration): string | undefined {
  const raw = decl.raws.value?.raw;
  const inValue = raw ? NOTE.exec(raw)?.[1] : undefined;
  if (inValue) return inValue;
  const next: ChildNode | undefined = decl.next();
  if (next?.type === 'comment' && !(next.raws.before ?? '').includes('\n')) {
    return /^\s*density:\s*([a-z-]+)\s*$/.exec(next.text)?.[1];
  }
  return undefined;
}

/** The groups that scale, by name. */
const SCALING: ReadonlySet<string> = new Set(DENSITY_GROUPS.filter((g) => g !== 'none'));

/**
 * Whether a declaration scales and by which group: its note first (the exception of a part:
 * a group, `none`, or `manual` for a formula that reads a multiplier itself), then the
 * properties that stay, then the group of the component.
 */
export function verdictOf(decl: Declaration, group: DensityGroup): Verdict {
  const parent = decl.parent;
  if (parent?.type === 'atrule' && (parent as AtRule).name === 'property') {
    return { kind: 'stay', reason: '@property' };
  }
  const note = noteOf(decl);
  if (note === 'manual') return { kind: 'manual' };
  if (note === 'none') return { kind: 'stay', reason: 'note' };
  if (note !== undefined && SCALING.has(note))
    return { kind: 'scale', group: note as ScalingGroup };
  const prop = decl.prop.toLowerCase();
  const custom = prop.startsWith('--');
  if (custom ? STAYING_CUSTOM.test(prop) : STAYING_PROPERTY.test(prop)) {
    return { kind: 'stay', reason: 'stroke, shadow, radius or type' };
  }
  const selector = parent?.type === 'rule' ? (parent as Rule).selector : '';
  if (!custom && BOX_SIZE.test(prop) && ICON.test(selector)) {
    return { kind: 'stay', reason: 'an icon follows the text' };
  }
  if (group === 'none') return { kind: 'stay', reason: 'group none' };
  if (group === 'container' && LAYOUT_WIDTH.test(prop)) {
    return { kind: 'stay', reason: 'a width of the layout' };
  }
  return { kind: 'scale', group };
}

/** A space bare, or as this file multiplies it: `calc(<space> * var(--magma-density-<g>))`, with or without the fallback the build adds. */
const SPACE =
  /calc\(\s*(--spacing\(\s*-?\d+(?:\.\d+)?\s*\)|var\(\s*--magma-rhythm-[a-z-]+\s*\))\s*\*\s*var\(\s*--magma-density-([a-z]+)\s*(?:,\s*1\s*)?\)\s*\)|(--spacing\(\s*(-?\d+(?:\.\d+)?)\s*\)|var\(\s*--magma-rhythm-([a-z-]+)\s*\))/g;

/** True when a bare space is already multiplied by a formula of its own (`calc(x * var(...) + y)`). */
const multipliedAt = (value: string, start: number, end: number): boolean =>
  value.slice(Math.max(0, start - 5), start) === 'calc(' &&
  /^\s*\*\s*var\(--magma-density-/.test(value.slice(end));

/**
 * A value with its spaces as the group wants them: every `--spacing(N)` of one step or more
 * multiplied by the multiplier of `group`, every rhythm relation by the multiplier of its own
 * group; with no group (a declaration that stays), every space bare. A space already
 * multiplied by the right group is left as it is, one multiplied by another group is moved to
 * the right one, so the rewrite runs again after a component changes group. `moved` counts
 * the spaces it changed.
 */
export function scaleValue(
  value: string,
  group: ScalingGroup | undefined,
): { value: string; moved: number } {
  let moved = 0;
  const next = value.replace(
    SPACE,
    (
      match: string,
      inner?: string,
      _was?: string,
      bare?: string,
      n?: string,
      relation?: string,
      at = 0,
    ) => {
      const space = inner ?? bare ?? match;
      if (inner === undefined && multipliedAt(value, at, at + match.length)) return match;
      let own: ScalingGroup | undefined;
      if (group !== undefined) {
        const step = n ?? /--spacing\(\s*(-?[\d.]+)/.exec(space)?.[1];
        const rel = relation ?? /--magma-rhythm-([a-z-]+)/.exec(space)?.[1];
        own =
          step !== undefined
            ? Math.abs(Number(step)) < HAIRLINE
              ? undefined
              : group
            : RHYTHM_GROUPS[rel ?? ''];
      }
      const out = own === undefined ? space : `calc(${space} * ${densityVar(own)})`;
      if (out !== match) moved += 1;
      return out;
    },
  );
  return { value: next, moved };
}

/** What the rewrite of one sheet did: the sheet, and the declarations it changed. */
export interface Densified {
  css: string;
  moved: number;
  /** a `manual` declaration that reads no multiplier: a mistake */
  errors: string[];
}

/**
 * The sheet with its spaces multiplied for a component of `group`. Only the values of the
 * declarations change: the comments, the order and the formatting stay as written.
 */
export function densify(css: string, group: DensityGroup, from = 'sheet.css'): Densified {
  const root = postcss.parse(css, { from });
  let moved = 0;
  const errors: string[] = [];
  root.walkDecls((decl) => {
    const raw = decl.raws.value?.raw ?? decl.value;
    if (!/--spacing\(|--magma-rhythm-/.test(raw)) return;
    const verdict = verdictOf(decl, group);
    if (verdict.kind === 'manual') {
      if (!raw.includes('var(--magma-density-')) {
        errors.push(
          `${from}:${decl.source?.start?.line}: ${decl.prop} is noted density: manual and reads no --magma-density-*`,
        );
      }
      return;
    }
    const by = verdict.kind === 'scale' ? verdict.group : undefined;
    const next = scaleValue(decl.value, by);
    if (next.moved === 0) return;
    moved += next.moved;
    if (decl.raws.value) {
      decl.raws.value = { value: next.value, raw: scaleValue(raw, by).value };
    }
    decl.value = next.value;
  });
  return { css: moved ? root.toString() : css, moved, errors };
}

/**
 * The controls that stand in one row with a field of their size (#691, decided on 2026-12-21):
 * each reads the height of its size from src/tailwind/control-height.css instead of computing
 * it, so that a field and a button of one size stand level at every density. For each, the
 * custom property that holds its height; `null` for one whose height comes from what it
 * renders: mds-tab-item and mds-radial-menu render an mds-button, the cells of mds-input-otp
 * are mds-input of size lg (the OTP reads the shared height for the width of a cell only).
 * docs/agents/patterns/density.md, "The height of a size".
 */
export const CONTROL_HEIGHT: Readonly<Record<string, string | null>> = {
  'mds-button': '--private-button-height',
  'mds-button-dropdown': '--private-button-dropdown-height',
  'mds-input': '--private-input-height',
  'mds-input-select': '--private-input-select-height',
  'mds-input-date': '--private-input-date-height',
  'mds-input-date-range': '--private-input-date-range-height',
  'mds-paginator-item': '--private-paginator-item-size',
  'mds-input-otp': null,
  'mds-tab-item': null,
  'mds-radial-menu': null,
};

/** The height of a size, as a member of the family reads it. */
const SHARED_HEIGHT = /var\(--private-control-height-(sm|md|lg|xl)\)/;

/** The sheet that declares the height of each size. */
const SHARED_SHEET = /@import\s+['"][^'"]*tailwind\/control-height\.css['"]/;

/**
 * What breaks the height of a size in the sheets of a member of the family (CONTROL_HEIGHT):
 * a declaration of its height that computes it instead of reading the one of its size, a
 * member that declares no height, or sheets that never import the one that declares it.
 */
export function controlHeightErrors(
  tag: string,
  sheets: readonly { name: string; css: string }[],
): string[] {
  const prop = CONTROL_HEIGHT[tag];
  if (prop === undefined || prop === null) return [];
  const errors: string[] = [];
  let declared = false;
  for (const { name, css } of sheets) {
    postcss.parse(css, { from: name }).walkDecls(prop, (decl) => {
      declared = true;
      const raw = decl.raws.value?.raw ?? decl.value;
      if (!SHARED_HEIGHT.test(raw) || /--spacing\(|\dpx|1lh/.test(raw)) {
        errors.push(
          `${name}: ${prop} computes the height of a size by itself (${raw.replace(/\s+/g, ' ')}); ` +
            'read var(--private-control-height-<size>) (src/tailwind/control-height.css, #691)',
        );
      }
    });
  }
  if (!declared) errors.push(`${tag}: declares no ${prop}, the height of its size (#691)`);
  if (!sheets.some(({ css }) => SHARED_SHEET.test(css))) {
    errors.push(
      `${tag}: no sheet imports src/tailwind/control-height.css, the height of each size`,
    );
  }
  return errors;
}
