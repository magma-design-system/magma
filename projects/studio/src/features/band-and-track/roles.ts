import { measureCell, parseColor, type Measure } from '../../engine/composite.js';
import { alphaAt, washOf, type Wash } from '../../engine/wash.js';
import { msg, type T } from '../../shared/i18n/i18n.js';

/*
  The preview of a transparent role (#1472): the band that holds the options you pick from and the
  track of a quantity, each the ink at an alpha times one intensity, so the surface beneath shows
  through. Every component of the category is drawn on the grounds it lands on, the page, a card,
  a well and a coloured fill, in a page of its own (roles.html) per mode, and the distance and the
  ratio of its band or track to the ground are measured under it, as the board of the tracks
  measured them (2026-11-20): when the theme moves an alpha or the intensity, every case of the
  role is seen at once.

  What is measured, and how a colour is laid over its ground, is the engine's (engine/composite.ts):
  this file draws the components and reads the colours their frame computes.
*/

export type RoleId = 'band' | 'track';

/** A ground a role lies on: the background of its cell. */
export interface Ground {
  id: 'page' | 'card' | 'well' | 'fill';
  label: string;
  background: string;
}

/**
 * The grounds of the board of the tracks: the three surfaces a component lies on and a coloured
 * fill (a banner), which declares no surface.
 */
export const GROUNDS: readonly Ground[] = [
  { id: 'page', label: msg('Page'), background: 'var(--magma-surface-default)' },
  { id: 'card', label: msg('Card'), background: 'var(--magma-surface-raised)' },
  { id: 'well', label: msg('Well'), background: 'var(--magma-surface-sunken)' },
  { id: 'fill', label: msg('Coloured fill'), background: 'var(--magma-info-wash-base)' },
];

/** A part measured in a cell: the element that paints it, and the part it lies on, if not the ground. */
export interface Part {
  label: string;
  element: Element | null | undefined;
  on?: string;
}

/** A component of the category: its markup and the parts of it that paint the role. */
export interface RoleRow {
  id: string;
  label: string;
  html: (t: T) => string;
  parts: (host: Element) => Part[];
}

const BAND = msg('band');
const SELECTED = msg('selected');
const TRACK = msg('track');

/** The value of an attribute, quoted. */
const attr = (value: string) => `"${value.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`;

/** The first element under `root` (its shadow tree first) that paints a background. */
export function painted(root: Element | null | undefined): Element | null {
  const queue: Element[] = root ? [root] : [];
  while (queue.length) {
    const one = queue.shift()!;
    // the window of the page the element is in: the frame, not the studio
    const view = one.ownerDocument.defaultView;
    const color = view ? parseColor(view.getComputedStyle(one).backgroundColor) : null;
    if (color && color[3] > 0) return one;
    queue.push(...(one.shadowRoot ? [...one.shadowRoot.children] : []), ...one.children);
  }
  return null;
}

const shadow = (host: Element, selector: string) => host.shadowRoot?.querySelector(selector);

/**
 * The categories of the transparent roles, each with its roles (the ones the page tunes, by the
 * name of the layer, `semantic.transparent`) and its components, as the board drew them.
 */
export const ROLES: Record<
  RoleId,
  { title: string; about: string; roles: Array<{ id: string; label: string }>; rows: RoleRow[] }
> = {
  band: {
    title: msg('Band'),
    roles: [
      { id: 'band', label: msg('Band') },
      { id: 'band-selected', label: msg('Selected option') },
    ],
    about: msg(
      'The band holds the options you pick from: the ink at {alpha} in light and {dark} in dark, times the intensity; the selected option is the white chip in light, the ink at {selected} over the band in dark.',
    ),
    rows: [
      {
        id: 'tab',
        label: 'mds-tab',
        html: (t) =>
          `<mds-tab><mds-tab-item label=${attr(t('All'))} selected></mds-tab-item><mds-tab-item label=${attr(t('Open'))}></mds-tab-item><mds-tab-item label=${attr(t('Closed'))}></mds-tab-item></mds-tab>`,
        parts: (host) => [
          { label: BAND, element: shadow(host, '.tabs') },
          { label: SELECTED, element: shadow(host, '.slider'), on: BAND },
        ],
      },
      {
        id: 'filter',
        label: 'mds-filter',
        html: (t) =>
          `<mds-filter label=${attr(t('Status'))}><mds-filter-item label=${attr(t('All'))} value="all"></mds-filter-item><mds-filter-item label=${attr(t('Open'))} value="open" count="12" selected></mds-filter-item><mds-filter-item label=${attr(t('Closed'))} value="closed" count="3"></mds-filter-item></mds-filter>`,
        parts: (host) => [
          { label: BAND, element: shadow(host, '.items') },
          { label: SELECTED, element: host.querySelector('mds-filter-item[selected]'), on: BAND },
        ],
      },
      {
        id: 'paginator',
        label: 'mds-paginator',
        html: () => '<mds-paginator pages="8" current-page="3"></mds-paginator>',
        parts: (host) => [{ label: BAND, element: shadow(host, '.pages') }],
      },
    ],
  },
  track: {
    title: msg('Track'),
    roles: [{ id: 'track', label: msg('Track') }],
    about: msg(
      'The track is the ground of a quantity: the ink at {alpha} in light and {dark} in dark, times the intensity; the fill of the quantity stays opaque.',
    ),
    rows: [
      {
        id: 'progress',
        label: 'mds-progress',
        html: (t) =>
          `<mds-progress progress="0.4" direction="horizontal" aria-label=${attr(t('Progress'))}></mds-progress>`,
        parts: (host) => [{ label: TRACK, element: painted(host) }],
      },
      {
        id: 'range',
        label: 'mds-input-range',
        html: (t) => `<mds-input-range value="40"><span>${t('Volume')}</span></mds-input-range>`,
        parts: (host) => [{ label: TRACK, element: shadow(host, '.track-total') }],
      },
      {
        id: 'radial',
        label: 'mds-radial-progress',
        html: () => '<mds-radial-progress progress="0.4"></mds-radial-progress>',
        parts: (host) => [{ label: TRACK, element: host }],
      },
      {
        id: 'stepper',
        label: 'mds-stepper-bar',
        html: (t) =>
          `<mds-stepper-bar items-done="1"><mds-stepper-bar-item icon="mi/baseline/person" icon-checked="mi/baseline/done" label=${attr(t('Account'))}></mds-stepper-bar-item><mds-stepper-bar-item icon="mi/baseline/badge" icon-checked="mi/baseline/done" label=${attr(t('Profile'))}></mds-stepper-bar-item><mds-stepper-bar-item icon="mi/baseline/home" icon-checked="mi/baseline/done" label=${attr(t('Address'))}></mds-stepper-bar-item></mds-stepper-bar>`,
        // the line of the last step, not reached: an mds-progress inside its shadow tree
        parts: (host) => [
          {
            label: TRACK,
            element: painted(
              shadow([...host.querySelectorAll('mds-stepper-bar-item')].pop()!, '.progress'),
            ),
          },
        ],
      },
    ],
  },
};

/**
 * The alphas of a category in each mode, in percent, at the multipliers of a wash in that mode
 * (wash.ts): the calibrated values of the layer with none.
 */
export function alphasOf(
  role: RoleId,
  wash: Wash = washOf(undefined),
): { light: number; dark: number; selected?: number } {
  const at = (id: string, mode: 'light' | 'dark') => alphaAt(id, mode, wash[mode].roles[id] ?? 1);
  const selected = role === 'band' ? at('band-selected', 'dark') : undefined;
  return {
    light: at(role, 'light') ?? 0,
    dark: at(role, 'dark') ?? 0,
    ...(selected === undefined ? {} : { selected }),
  };
}

/** The grid of a role on its grounds: a row per component, a cell per ground, a line for the measure. */
export function rolesMarkup(role: RoleId, t: T): string {
  const { rows } = ROLES[role];
  const head = `<div></div>${GROUNDS.map((ground) => `<div class="roles-ground">${t(ground.label)}</div>`).join('')}`;
  const body = rows
    .map(
      (row) =>
        `<div class="roles-name"><code>${row.label}</code></div>${GROUNDS.map(
          (ground) =>
            `<div class="roles-cell" data-row="${row.id}" data-ground="${ground.id}" style="background-color: ${ground.background}"><div class="roles-slot">${row.html(t)}</div><p class="roles-measure"></p></div>`,
        ).join('')}`,
    )
    .join('');
  return `<div class="roles-grid" data-role="${role}" style="--roles-grounds: ${GROUNDS.length}">${head}${body}</div>`;
}

/** The line under a cell: each part with its distance and its ratio. */
export function measureLine(measures: Measure[], t: T): string {
  return measures
    .map(({ label, on, distance, ratio: value }) => {
      const sign = distance >= 0 ? '+' : '';
      return on
        ? t('{part} {distance} ({ratio}:1 on the {on})', {
            part: t(label),
            distance: `${sign}${distance.toFixed(1)}`,
            ratio: value.toFixed(2),
            on: t(on),
          })
        : t('{part} {distance} ({ratio}:1)', {
            part: t(label),
            distance: `${sign}${distance.toFixed(1)}`,
            ratio: value.toFixed(2),
          });
    })
    .join(' · ');
}

/**
 * Ends the transitions and the animations of a page, its shadow trees included, after the styles
 * are computed again: a component that fades its background (`transition-property:
 * background-color`) reads back the colour it starts from until it ends, and the measure is of
 * the colour it lands on.
 */
export function finishAnimations(page: Document) {
  page.body?.getBoundingClientRect();
  const roots: Array<Document | ShadowRoot> = [page];
  for (let index = 0; index < roots.length; index++)
    for (const element of roots[index].querySelectorAll('*'))
      if (element.shadowRoot) roots.push(element.shadowRoot);
  for (const root of roots)
    for (const animation of root.getAnimations?.() ?? [])
      try {
        animation.finish();
      } catch {
        // an animation with no end (infinite) keeps running
      }
}

/** Measures every cell of the grid of a page and writes the line under it; returns the measures. */
export function measurePage(page: Document, role: RoleId, t: T): Record<string, Measure[]> {
  const view = page.defaultView;
  const out: Record<string, Measure[]> = {};
  if (!view) return out;
  finishAnimations(page);
  for (const cell of page.querySelectorAll<HTMLElement>('.roles-cell')) {
    const row = ROLES[role].rows.find((one) => one.id === cell.dataset.row);
    const host = cell.querySelector('.roles-slot')?.firstElementChild;
    if (!row || !host) continue;
    const ground = parseColor(view.getComputedStyle(cell).backgroundColor);
    if (!ground) continue;
    const measures = measureCell(
      ground,
      row.parts(host).map(({ label, element, on }) => ({
        label,
        on,
        color: element ? parseColor(view.getComputedStyle(element).backgroundColor) : null,
      })),
    );
    out[`${cell.dataset.row}/${cell.dataset.ground}`] = measures;
    const line = cell.querySelector('.roles-measure');
    if (line) line.textContent = measureLine(measures, t);
  }
  return out;
}
