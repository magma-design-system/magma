import type { ComponentChildren } from 'preact';
import { COLOR_MODES } from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';
import { readyThemeColours, type ReadyTheme, type RoleSwatch } from '../../engine/opening.js';
import type { ThemeSets } from '../../engine/theme-list.js';
import { ColorInput, Field } from '../magma/magma.js';
import { useT, type T } from '../i18n/i18n.js';

/*
  The starts of a theme and the themes of a preset, as banners (decided on 2026-11-30; the opening
  drew the starts as cards until then, and so did the first render of the home): a ready theme
  with its colours by role, a brand colour with its field, a theme of the preset with its colours.
  The introduction shows the starts among the starts of the work, which open a new work; the
  dialog New theme of the stage Themes shows them to add a theme to the work that is open; Themes
  shows its themes the same way, in its first state. What an action does is the caller's.

  Each is an mds-banner, `variant="light"`: decorative and silent, with no role (mds-banner gives
  `light` the role presentation and no live region), its icon, its headline, its content in the
  default slot and its actions in the slot `action`, at the end of the row under the content. A
  set of them stands in a grid whose rows are as tall as the tallest (`auto-rows-fr`), each banner
  the whole height of its row (`h-full`), so they line up (the maintainer, 2026-11-30, on the
  render). The colours of a theme are data, painted inline.
*/

/** The icons of the starts and of a theme. */
export const START_ICONS = {
  preset: 'mi/baseline/inventory-2',
  colour: 'mi/baseline/colorize',
  theme: 'mi/baseline/theater-comedy',
} as const;

/** The grid of a set of banners: one under the other, two a row from `two-cards`, rows even. */
export const BANNER_GRID =
  'grid auto-rows-fr items-stretch gap-between-containers @min-two-cards/starts:grid-cols-2';

/** The modes of a theme, in words. */
export function modesWords(t: T, modes: readonly string[]): string {
  if (modes.length === COLOR_MODES.length) return t('light and dark');
  return t(modes[0] === 'light' ? 'light only' : 'dark only');
}

/**
 * A start, or a theme, as a banner: its icon and headline, what it holds, its actions (each an
 * element with `slot="action"`).
 */
export function StartBanner({
  icon,
  headline,
  children,
  actions,
}: {
  icon: string;
  headline: string;
  children: ComponentChildren;
  actions: ComponentChildren;
}) {
  return (
    <mds-banner class="h-full" variant="light" icon={icon} headline={headline}>
      <div class="grid gap-between-fields">{children}</div>
      {actions}
    </mds-banner>
  );
}

/** A row of colours by role, under its caption: each swatch named by its role and its colour. */
export function Swatches({ caption, swatches }: { caption: string; swatches: RoleSwatch[] }) {
  return (
    <div class="grid gap-title-content">
      <mds-text typography="caption" tag="p">
        {caption}
      </mds-text>
      <span class="flex flex-wrap gap-inline" role="list">
        {swatches.map(({ role, hex }) => (
          <span
            role="listitem"
            class="inline-block size-800 rounded-md border border-border-muted"
            style={{ background: hex }}
            title={`${role} ${hex}`}
            aria-label={`${role} ${hex}`}
            data-role={role}
          ></span>
        ))}
      </span>
    </div>
  );
}

/** The colours of a theme by role: its grounds and texts, then its accents. */
export function ThemeColours({
  colours,
}: {
  colours: { grounds: RoleSwatch[]; accents: RoleSwatch[] };
}) {
  const t = useT();
  return (
    <>
      <Swatches caption={t('Backgrounds and text')} swatches={colours.grounds} />
      <Swatches caption={t('Accents')} swatches={colours.accents} />
    </>
  );
}

/**
 * A ready theme Magma ships: its tint, its accent and its modes, its colours by role in light (its
 * grounds and texts, its accents), and its start, `action`.
 */
export function ReadyThemeBanner({
  theme,
  sets,
  action,
  onStart,
}: {
  theme: ReadyTheme;
  /** The role sets of the preset the ready themes come with (themeSetsOf): their colours. */
  sets: ThemeSets | null;
  /** The label of its start, which names the theme. */
  action: string;
  onStart: () => void;
}) {
  const t = useT();
  const accent = (theme.accents.accent ?? 'variant-primary').replace('variant-', '');
  return (
    <StartBanner
      icon={START_ICONS.theme}
      headline={theme.name}
      actions={
        <mds-button
          slot="action"
          variant="primary"
          tone="outline"
          label={action}
          onClick={onStart}
        ></mds-button>
      }
    >
      <mds-text typography="detail" tag="p">
        {t('{tint}, accent {accent}; {modes}', {
          tint: theme.tint,
          accent,
          modes: modesWords(t, theme.modes),
        })}
      </mds-text>
      {sets && <ThemeColours colours={readyThemeColours(sets, theme)} />}
    </StartBanner>
  );
}

/** A brand colour, the accent of a theme of the product: its field and its start. */
export function BrandColourBanner({
  value,
  onValue,
  onStart,
}: {
  value: string;
  onValue: (hex: string) => void;
  onStart: () => void;
}) {
  const t = useT();
  return (
    <StartBanner
      icon={START_ICONS.colour}
      headline={t('A brand colour')}
      actions={
        <mds-button
          slot="action"
          variant="primary"
          tone="weak"
          label={t('Start from this colour')}
          onClick={onStart}
        ></mds-button>
      }
    >
      <mds-text typography="detail" tag="p">
        {t('The colour of your brand becomes the accent of a theme of yours.')}
      </mds-text>
      <Field label={t('Brand colour')}>
        <ColorInput value={value} onValue={onValue} />
      </Field>
    </StartBanner>
  );
}
