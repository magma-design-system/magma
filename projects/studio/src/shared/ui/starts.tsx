import type { ComponentChildren } from 'preact';
import { COLOR_MODES } from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';
import { readyThemeColours, type ReadyTheme, type RoleSwatch } from '../../engine/opening.js';
import type { ThemeSets } from '../../engine/theme-list.js';
import { ColorInput, Field } from '../magma/magma.js';
import { useT, type T } from '../i18n/i18n.js';

/*
  The starts of a theme and the themes of a preset, as cards (decided on 2026-11-30; the opening
  drew the starts as cards, the first render of the home as banners, the maintainer kept them
  silent: cards): a ready theme with its colours by role, a brand colour with its field, a theme of
  the preset with its colours. The introduction shows the starts among the starts of the work,
  which open a new work; the dialog New theme of the stage Themes shows them to add a theme to the
  work that is open; Themes shows its themes the same way, in its first state. What an action does
  is the caller's.

  Each is an mds-card: its header the icon (muted) and the title, its content what it holds (the
  text, the swatches, the colour field), its footer the actions. A set of them stands in a grid
  whose rows are as tall as the tallest (`auto-rows-fr`), each card the whole height of its row
  (`h-full`), so the footers line up at the foot (the maintainer, 2026-11-30, on the render). The
  labels of the swatches take the typography of the label of a field. The colours of a theme are
  data, painted inline.
*/

/** The icons of the starts and of a theme. */
export const START_ICONS = {
  preset: 'mi/baseline/inventory-2',
  colour: 'mi/baseline/colorize',
  theme: 'mi/baseline/theater-comedy',
} as const;

/** The grid of a set of cards: one under the other, two a row from `two-cards`, rows even. */
export const CARD_GRID =
  'grid auto-rows-fr items-stretch gap-between-containers @min-two-cards/starts:grid-cols-2';

/** The modes of a theme, in words. */
export function modesWords(t: T, modes: readonly string[]): string {
  if (modes.length === COLOR_MODES.length) return t('light and dark');
  return t(modes[0] === 'light' ? 'light only' : 'dark only');
}

/**
 * A start, or a theme, as a card: its icon and title (a text, or a link that opens what it names),
 * what stands beside the title (the verdict of a theme), what it holds, its actions.
 */
export function StartCard({
  icon,
  title,
  beside,
  children,
  actions,
}: {
  icon: string;
  title: ComponentChildren;
  beside?: ComponentChildren;
  children: ComponentChildren;
  actions: ComponentChildren;
}) {
  return (
    <mds-card class="h-full">
      <mds-card-header>
        <div class="flex flex-wrap items-center gap-inline">
          <mds-icon name={icon} class="text-fg-muted" aria-hidden="true"></mds-icon>
          <mds-text typography="h5" tag="h3">
            {title}
          </mds-text>
          {beside}
        </div>
      </mds-card-header>
      <mds-card-content class="grid content-start gap-between-fields">{children}</mds-card-content>
      <mds-card-footer>
        <div class="flex flex-wrap justify-end gap-inline">{actions}</div>
      </mds-card-footer>
    </mds-card>
  );
}

/** A row of colours by role, under its caption: each swatch named by its role and its colour. */
export function Swatches({ caption, swatches }: { caption: string; swatches: RoleSwatch[] }) {
  return (
    <div class="grid gap-title-content">
      <mds-text typography="label" tag="p">
        {caption}
      </mds-text>
      <span class="flex flex-wrap gap-100" role="list">
        {swatches.map(({ role, hex }) => (
          <span
            role="listitem"
            class="inline-block size-800 rounded-sm relative"
            style={{ background: hex }}
            title={`${role} ${hex}`}
            aria-label={`${role} ${hex}`}
            data-role={role}
          >
            <span class="absolute inset-0 flex items-center justify-center rounded-sm shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)]"></span>
          </span>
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
export function ReadyThemeCard({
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
    <StartCard
      icon={START_ICONS.theme}
      title={theme.name}
      actions={
        <mds-button variant="primary" tone="outline" label={action} onClick={onStart}></mds-button>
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
    </StartCard>
  );
}

/** A brand colour, the accent of a theme of the product: its field and its start. */
export function BrandColourCard({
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
    <StartCard
      icon={START_ICONS.colour}
      title={t('A brand colour')}
      actions={
        <mds-button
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
    </StartCard>
  );
}
