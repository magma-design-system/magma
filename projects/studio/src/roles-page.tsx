import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs';
import {
  WASH_INTENSITY,
  alphaProperty,
  semantic,
} from '@maggioli-design-system/design-tokens/semantic.config';
import { COLOR_MODES } from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';
import { applyFrame, type Scheme } from './frame.js';
import { washBounds, type WashBound } from './gate.js';
import { msg, useT, type T } from './i18n.js';
import { Field, Range, Select } from './magma.js';
import { alphasOf, measurePage, rolesMarkup, ROLES, type RoleId } from './roles.js';
import { sceneStyle } from './scene-css.js';
import { settled } from './states.js';
import { updateWash, useThemeChoices } from './theme-choices.js';
import { WASH_RANGE, alphaAt, modesOfRole, setsWash, washOf } from './wash.js';
import './roles.css';

/*
  The page Band and track of the Colors section (#1472): a preview per transparent role, the band
  and the track, each the real components of its category on the page, a card, a well and a
  coloured fill, light and dark side by side (roles.html, one frame per mode), with the distance
  and the ratio of the role to its ground under each (roles.ts). It paints the theme the person
  chooses, in the configuration they edit (scene-css.ts).

  The wash of that theme is tuned here ("After this part" of #1472, decided by vittorio on
  2026-11-20): the intensity, and the roles grouped by category, each a multiplier of its
  calibrated alpha (wash.ts). They are choices of the theme, kept with the others of the Themes
  page: the export writes them, the frames paint them through it, the gate judges them. The top of
  each range is what the gate allows (`washBounds`, gate.ts): the highest value at which the text on
  the band holds its floors, in every mode the theme is used in, the other values where they are;
  under the range, the pair that fails first beyond it.
*/

const ROLE_IDS: RoleId[] = ['band', 'track'];

/** The theme of a page with no configuration yet: the base one, the first of the layer. */
const BASE_THEME = Object.keys(semantic.themes)[0];

/** The name of a mode inside a sentence. */
const MODE_NAMES = { light: msg('light'), dark: msg('dark') } as const;
/** One mode of a role: the page of the role in a frame, as tall as what it shows. */
function RoleFrame({
  role,
  scheme,
  theme,
  modes,
  css,
}: {
  role: RoleId;
  scheme: Scheme;
  theme: string;
  modes: readonly Scheme[];
  /** The palette and the themes, the wash of each included (scene-css.ts). */
  css?: string;
}) {
  const t = useT();
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(0);
  const [height, setHeight] = useState<number>();
  const markup = rolesMarkup(role, t);

  useEffect(() => {
    const page = frame.current?.contentDocument;
    const main = page?.getElementById('roles');
    if (!page || !main) return;
    // the wash of the theme comes with its CSS: every element computes its band and track again
    applyFrame(page, { theme, scheme, contrast: false, css, modes });
    if (main.dataset.markup !== markup) {
      main.innerHTML = markup;
      main.dataset.markup = markup;
    }
    const view = page.defaultView;
    const measure = () => {
      measurePage(page, role, t);
      setHeight(
        Math.ceil(
          main.getBoundingClientRect().bottom +
            (view?.scrollY ?? 0) +
            parseFloat(view?.getComputedStyle(page.body).marginBlockEnd ?? '0'),
        ),
      );
    };
    let live = true;
    // the computed colours need no paint: measured as soon as the components are ready, with no
    // animation frame, which a frame out of view or a hidden pane never runs
    void settled(page).then(() => {
      if (live) measure();
    });
    view?.addEventListener('resize', measure);
    return () => {
      live = false;
      view?.removeEventListener('resize', measure);
    };
  }, [role, scheme, theme, modes, css, markup, loaded]);

  return (
    <iframe
      ref={frame}
      class="roles-frame"
      src="roles.html"
      data-scheme={scheme}
      title={t(
        scheme === 'light'
          ? '{role} on its grounds, light mode'
          : '{role} on its grounds, dark mode',
        {
          role: t(ROLES[role].title),
        },
      )}
      style={height ? { blockSize: `${height}px` } : undefined}
      onLoad={() => setLoaded((count) => count + 1)}
    />
  );
}

/** A multiplier as the page writes it: two decimals, after a times sign. */
const times = (value: number) => `×${value.toFixed(2)}`;

/** What bounds a range: the top it reaches, and the pair of the gate that fails first beyond it. */
function boundText(t: T, bound: WashBound): string {
  const { max, limit } = bound;
  if (!limit)
    return t('Up to {max}, the top of the range: no text on it falls under its floor.', {
      max: times(max),
    });
  const pair = {
    fg: limit.fgToken,
    bg: limit.bgToken,
    mode: t(MODE_NAMES[limit.mode]),
    achieved: limit.achieved,
    target: limit.target,
  };
  return max === 0
    ? t('{fg} on {bg} fails in {mode} even with no ink: Lc {achieved}, under {target}.', pair)
    : t('Up to {max}: beyond it, {fg} on {bg} in {mode} falls to Lc {achieved}, under {target}.', {
        ...pair,
        max: times(max),
      });
}

/**
 * A range of the wash: its name and value, the range up to the bound the gate allows, the custom
 * properties it writes, and what bounds it. A value set over the bound (the configuration changed
 * since) is said, and the range shows the bound until it is moved.
 */
function WashRange({
  id,
  label,
  value,
  bound,
  properties,
  onValue,
}: {
  id: string;
  label: string;
  value: number;
  bound?: WashBound;
  /** The custom properties the value writes, with their values. */
  properties: string;
  onValue: (value: number) => void;
}) {
  const t = useT();
  const max = bound?.max ?? WASH_RANGE.max;
  return (
    <div class="roles-wash" data-wash={id}>
      <mds-text typography="caption" tag="p">
        {t('{name}: {value}', { name: label, value: times(value) })}
      </mds-text>
      <Range
        value={Math.min(value, max)}
        onValue={onValue}
        min={WASH_RANGE.min}
        max={max}
        step={WASH_RANGE.step}
        label={label}
        disabled={max === WASH_RANGE.min}
      />
      <mds-text typography="caption" tag="p" class="studio-muted roles-properties">
        <code>{properties}</code>
      </mds-text>
      {bound && (
        <mds-text typography="caption" tag="p" class="studio-muted roles-bound">
          {boundText(t, bound)}
        </mds-text>
      )}
      {value > max && (
        <mds-text typography="caption" tag="p" class="roles-over">
          {t('Set at {value}, over the bound: the gate fails it until the range is moved.', {
            value: times(value),
          })}
        </mds-text>
      )}
    </div>
  );
}

/** The page Band and track. */
export function RolesPreview({ config }: { config: MagmaConfig }) {
  const t = useT();
  const choices = useThemeChoices();
  const scene = useMemo(() => sceneStyle(config, choices), [config, choices]);
  const themes = scene?.themes ?? [];
  const [role, setRole] = useState<RoleId>('band');
  const [chosen, setTheme] = useState('');
  const theme = themes.find((one) => one.name === chosen) ?? themes[0];
  const family = theme?.family ?? semantic.tint;
  // a theme of one mode is seen in that mode only (#1274)
  const modes: readonly Scheme[] = theme?.modes ?? COLOR_MODES;
  const own = choices.wash[family];
  const wash = washOf(own, choices.wash[semantic.tint]);
  const bounds = useMemo(
    () => (theme ? washBounds(config, choices, theme.name) : null),
    [config, choices, theme?.name],
  );
  const alphas = alphasOf(role, wash);
  const percent = (value: number) => `${Number(value.toFixed(2))}%`;
  /** The alpha a role writes, in each mode of the theme it has one in. */
  const alphasLine = (id: string) =>
    `--${alphaProperty(id)}: ${modesOfRole(id, modes)
      .map((mode) => `${percent(alphaAt(id, mode, wash.roles[id])!)} (${t(MODE_NAMES[mode])})`)
      .join(' · ')}`;
  const baseName = themes.find((one) => one.family === semantic.tint)?.name ?? '';

  return (
    <div class="roles">
      <mds-text typography="detail" tag="p" class="studio-muted">
        {t(
          'A preview per transparent role: the components of its category on the page, a card, a well and a coloured fill, with the distance (OKLab L x 100, negative = darker) and the ratio of the role to its ground under each.',
        )}
      </mds-text>
      <mds-text typography="detail" tag="p" class="studio-muted">
        {t(
          'The wash of the theme: the intensity multiplies every alpha, and each role is a multiple of its calibrated alpha, 1 the value of Magma. Each range stops where the text on the band would fall under its floor; the theme exports them.',
        )}
      </mds-text>
      <div class="roles-controls">
        {themes.length > 1 && (
          <Field label={t('Theme')} short>
            <Select
              value={theme?.name ?? ''}
              onValue={setTheme}
              options={themes.map((one) => ({ value: one.name, label: one.name }))}
            />
          </Field>
        )}
        <WashRange
          id="intensity"
          label={t('Wash intensity')}
          value={wash.intensity}
          bound={bounds?.intensity}
          properties={`--${WASH_INTENSITY}: ${Number(wash.intensity.toFixed(2))}`}
          onValue={(intensity) => updateWash(family, { intensity })}
        />
        {setsWash(own) && (
          <mds-button
            type="button"
            variant="dark"
            tone="outline"
            size="md"
            class="roles-reset"
            label={
              theme?.name === baseName || !baseName
                ? t('Back to the calibrated values')
                : t('Back to the wash of {theme}', { theme: baseName })
            }
            onClick={() => updateWash(family)}
          ></mds-button>
        )}
      </div>
      <mds-tab
        aria-label={t('Category')}
        onmdsTabChange={(event: CustomEvent<{ id: number; value?: string }>) => {
          const value = event.detail?.value as RoleId | undefined;
          if (value && ROLE_IDS.includes(value)) setRole(value);
        }}
      >
        {ROLE_IDS.map((id) => (
          <mds-tab-item
            type="button"
            label={t(ROLES[id].title)}
            value={id}
            selected={id === role}
          ></mds-tab-item>
        ))}
      </mds-tab>
      <div class="roles-category" data-role={role}>
        {ROLES[role].roles
          .filter(({ id }) => modesOfRole(id, modes).length > 0)
          .map(({ id, label }) => (
            <WashRange
              key={`${family}/${id}`}
              id={id}
              label={t(label)}
              value={wash.roles[id]}
              bound={bounds?.[id]}
              properties={alphasLine(id)}
              onValue={(multiplier) => updateWash(family, { role: id, multiplier })}
            />
          ))}
      </div>
      <mds-text typography="detail" tag="p" class="roles-about" data-role={role}>
        {t(ROLES[role].about, {
          alpha: percent(alphas.light),
          dark: percent(alphas.dark),
          selected: percent(alphas.selected ?? 0),
        })}
      </mds-text>
      <div class="roles-frames">
        {modes.map((scheme) => (
          <RoleFrame
            key={scheme}
            role={role}
            scheme={scheme}
            theme={theme?.name ?? BASE_THEME}
            modes={modes}
            css={scene?.css}
          />
        ))}
      </div>
    </div>
  );
}
