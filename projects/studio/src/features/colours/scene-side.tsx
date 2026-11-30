import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs';
import { COLOR_MODES } from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';
import { paintedBy, paintedSelector, paintsAny, type Painted } from '../../engine/paints.js';
import type { ConfigTheme } from '../../engine/scene-css.js';
import type { ThemeChoices } from '../../engine/theme-choices.js';
import { applyFrame, markPainted, type Scheme } from '../../shared/frames/frame.js';
import { Check, Field, Select } from '../../shared/magma/magma.js';
import { msg, plural, useT, type T } from '../../shared/i18n/i18n.js';
import { IT_COLOURS } from './i18n-it.js';

/*
  The scene of the family (palette-side.tsx until #1403, the side of Colours until 2026-11-30): a
  page of a product painted with the preset at every change, so a change (a hue shifting above all)
  shows on real components while it is made (vittorio, 2026-11-06). The page is the scene of the
  Theme section, set as that section sets it (frame.ts) with the palette and the themes of the
  stage Themes (scene-css.ts).

  Since the layout of 2026-11-30 (questions 1 and 2) it is the widest region of Colours, beside
  the controls and fixed while they scroll, as wide as its column: the breakpoint is no longer
  chosen, a switch caps it at the width of a phone. Its conditions stand over it: the theme (the
  one the family is seen in first), the mode (a theme of one mode is seen in that mode only) and
  more contrast. Narrower than the desktop it is one of the three regions, chosen from the tab bar.

  The page shows what the family paints (paints.ts, #1308) in the theme chosen: the theme drawn
  from it, whose surfaces are the whole page, or the elements whose variant paints with it, put
  first in the page with what holds them (scene.html), in their context and at full colour
  (decided with vittorio, 2026-11-07, over the rest dimmed). A family that paints no component
  says so instead of a page that would not move.
*/

const SCHEMES: ReadonlyArray<{ id: Scheme; label: string }> = [
  { id: 'light', label: msg('Light') },
  { id: 'dark', label: msg('Dark') },
];

/** The words of a list: `a, b and c`. */
export const listOf = (t: T, words: readonly string[]) =>
  words.length < 2
    ? words.join('')
    : t('{list} and {last}', { list: words.slice(0, -1).join(', '), last: words.at(-1) ?? '' });

/** A component as the line over the scene names it: mds-input-field is `input field`. */
const wordOf = (tag: string) => tag.replace(/^mds-/, '').replaceAll('-', ' ');

/** The variants the page puts first: all but the neutral ones of a theme, its whole page. */
export const placed = (painted: Painted) =>
  painted.variants.filter((one) => one.kind !== 'Neutral');

/** What the family paints, in a line over the scene: the surfaces of its theme, the elements first. */
export function paintsLine(t: T, family: string, painted: Painted, tags: readonly string[]) {
  const name = family.split('.')[1] ?? family;
  const variants = [...new Set(placed(painted).map((one) => one.variant))];
  const through = [
    ...new Set(
      placed(painted)
        .map((one) => one.through)
        .filter((one) => one !== family),
    ),
  ];
  const parts: string[] = [];
  if (painted.surfaces)
    parts.push(
      t('{name} is the family of the theme {theme}, whose surfaces are the whole page', {
        name,
        theme: painted.theme?.name ?? '',
      }),
    );
  if (variants.length) {
    const seen = [...new Set(tags)].map(wordOf);
    const list = { name, variants: listOf(t, variants) };
    const paints = [
      painted.surfaces
        ? plural(
            t,
            variants.length,
            'it paints the variant {variants}',
            'it paints the variants {variants}',
            list,
          )
        : plural(
            t,
            variants.length,
            '{name} paints the variant {variants}',
            '{name} paints the variants {variants}',
            list,
          ),
      ...(through.length ? [t('through {families}', { families: listOf(t, through) })] : []),
    ].join(' ');
    parts.push(
      seen.length
        ? t('{paints}, first in the page: {elements}', { paints, elements: listOf(t, seen) })
        : t('{paints}, which no element of the page takes', { paints }),
    );
  }
  return `${parts.join('; ')}.`;
}

/**
 * The scene of the family, with its conditions. `painted` is what the family paints across the
 * themes (paints.ts), solved by the page, which shows it in its head too: its theme is the one the
 * scene opens on. `themes` are the themes of the preset, the base first (scene-css.ts).
 */
export function SceneSide({
  family,
  painted,
  config,
  themes,
  choices,
  scene,
}: {
  /** The family edited, by its full name (`status.error`). */
  family: string;
  painted: Painted | undefined;
  config: MagmaConfig;
  themes: readonly ConfigTheme[];
  choices: ThemeChoices;
  /** The CSS of the scene: the palette and the themes of the preset. */
  scene: string | undefined;
}) {
  const t = useT(IT_COLOURS);
  // the theme chosen for a family: another family opens on its own theme again
  const [chosen, setChosen] = useState<{ family: string; theme: string } | null>(null);
  const [picked, setScheme] = useState<Scheme>('light');
  const [contrast, setContrast] = useState(false);
  const [phone, setPhone] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const frame = useRef<HTMLIFrameElement>(null);
  const shownFamily = useRef<string | undefined>(undefined);

  const own = painted?.theme?.name ?? themes[0]?.name;
  const themeName = chosen?.family === family ? chosen.theme : own;
  const theme = themes.find((one) => one.name === themeName) ?? painted?.theme;
  // what the family paints in the theme chosen: the theme alone, as paintedBy reads its first
  const here = useMemo(
    () =>
      theme && theme.name !== painted?.theme?.name
        ? paintedBy(family, { config, themes: [theme], choices })
        : painted,
    [family, theme?.name, painted, config, choices],
  );
  // the page stands while the family paints something in some theme; in a theme where it paints
  // nothing, the page shows that theme as it is, and the line over it says so
  const paints = !painted || paintsAny(painted);
  const paintsHere = !here || paintsAny(here);
  // the neutral variants of a theme are its whole page, which has nothing to put first
  const selector = useMemo(
    () => (here ? paintedSelector(placed(here).map((one) => one.variant)) : ''),
    [here],
  );
  const modes: readonly Scheme[] = theme?.modes ?? COLOR_MODES;
  const scheme: Scheme = modes.includes(picked) ? picked : modes[0];

  useEffect(() => {
    const page = frame.current?.contentDocument;
    if (!page?.documentElement || !theme) return;
    applyFrame(page, { theme: theme.name, scheme, contrast, css: scene, modes });
    setTags(markPainted(page, family, selector));
    // another family starts from the head of the page, where its elements are
    if (shownFamily.current !== family) {
      shownFamily.current = family;
      page.defaultView?.scrollTo({ top: 0, behavior: 'instant' });
    }
  }, [theme?.name, scheme, contrast, scene, loaded, family, selector, paints]);

  return (
    <div class="grid h-full min-h-0 grid-rows-[auto_auto_minmax(0,1fr)] gap-between-fields">
      <div class="grid gap-title-content">
        {/* on a narrow window the region stands alone: the family it paints names it */}
        <mds-text typography="caption" tag="p" class="text-fg-muted @min-desktop/workspace:hidden">
          {family}
        </mds-text>
        <mds-text typography="section" tag="h2" id="colours-scene-title">
          {t('Scene')}
        </mds-text>
        <div
          class="flex flex-wrap items-end gap-x-between-fields gap-y-inline"
          role="toolbar"
          aria-label={t('The conditions of the scene')}
        >
          <div class="min-w-[calc(var(--spacing)*4800)]">
            <Field label={t('Theme')}>
              <Select
                // mds-input-select reads its options once: another set of themes mounts it again
                key={themes.map((one) => one.name).join('|')}
                value={theme?.name ?? ''}
                options={themes.map((one) => ({ value: one.name, label: one.name }))}
                onValue={(next) => setChosen({ family, theme: next })}
              />
            </Field>
          </div>
          <mds-tab
            aria-label={t('Mode')}
            onmdsTabChange={(event: CustomEvent<{ id: number; value?: string }>) => {
              const value = SCHEMES.find((one) => one.id === event.detail?.value);
              if (value) setScheme(value.id);
            }}
          >
            {SCHEMES.map((one) => (
              <mds-tab-item
                type="button"
                label={t(one.label)}
                value={one.id}
                selected={one.id === scheme}
                disabled={!modes.includes(one.id)}
                title={
                  modes.includes(one.id) || !theme
                    ? undefined
                    : modes[0] === 'light'
                      ? t('{theme} is light only', { theme: theme.name })
                      : t('{theme} is dark only', { theme: theme.name })
                }
              ></mds-tab-item>
            ))}
          </mds-tab>
          <div class="flex flex-wrap items-center gap-x-between-fields gap-y-inline">
            <Check type="switch" checked={contrast} onChecked={setContrast}>
              {t('More contrast')}
            </Check>
            <Check type="switch" checked={phone} onChecked={setPhone}>
              {t('Phone width')}
            </Check>
          </div>
        </div>
      </div>
      {here && paints ? (
        <mds-text typography="detail" tag="p" class="max-w-text text-fg-muted">
          {paintsHere
            ? paintsLine(t, family, here, tags)
            : t('{name} paints nothing in the theme {theme}: the page shows the theme as it is.', {
                name: family,
                theme: theme?.name ?? '',
              })}
        </mds-text>
      ) : (
        <span></span>
      )}
      {paints ? (
        <iframe
          ref={frame}
          class="colours-scene"
          data-phone={phone ? '' : undefined}
          src="scene.html"
          title={t(scheme === 'light' ? '{title}, light mode' : '{title}, dark mode', {
            title: t('The theme {theme} on a page of a product', { theme: theme?.name ?? '' }),
          })}
          onLoad={() => setLoaded((count) => count + 1)}
        />
      ) : (
        <div class="colours-scene p-inset" data-phone={phone ? '' : undefined}>
          <mds-text typography="detail" tag="p">
            {t(
              '{name} paints no component of Magma: no variant of a component takes it, no theme points an accent at it and no theme is drawn from it.',
              { name: family },
            )}
          </mds-text>
        </div>
      )}
    </div>
  );
}
