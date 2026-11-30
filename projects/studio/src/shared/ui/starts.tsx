import type { ComponentChildren } from 'preact';
import { COLOR_MODES } from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';
import { readyThemeColours, type ReadyTheme, type RoleSwatch } from '../../engine/opening.js';
import type { ThemeSets } from '../../engine/theme-list.js';
import { ColorInput, Field } from '../magma/magma.js';
import { useT, type T } from '../i18n/i18n.js';

/*
  The starts of a theme, as cards (decided on 2026-11-30; the opening drew them until then): a
  ready theme with its colours by role, and a brand colour with its field. The introduction shows
  them among the starts of the work, which open a new work; the dialog New theme of the stage
  Themes shows them to add a theme to the work that is open. What a start does is the caller's:
  the card hands back the click. A card is an item of a set, an mds-card (surfaces); the colours of
  a theme are data, painted inline.
*/

/** The modes of a theme, in words. */
function modesWords(t: T, modes: readonly string[]): string {
  if (modes.length === COLOR_MODES.length) return t('light and dark');
  return t(modes[0] === 'light' ? 'light only' : 'dark only');
}

/** A card of a start: its title, what it is, what it holds, its actions. */
export function StartCard({
  title,
  says,
  children,
  actions,
}: {
  title: string;
  says: string;
  children?: ComponentChildren;
  actions: ComponentChildren;
}) {
  return (
    <mds-card>
      <mds-card-header>
        <div class="grid gap-200">
          <mds-text typography="part" tag="h3">
            {title}
          </mds-text>
          <mds-text typography="detail" tag="p" class="text-fg-muted">
            {says}
          </mds-text>
        </div>
      </mds-card-header>
      <mds-card-content>
        <div class="grid gap-between-fields">
          {children}
          <div class="flex flex-wrap gap-inline">{actions}</div>
        </div>
      </mds-card-content>
    </mds-card>
  );
}

/** A row of colours by role, under its caption: each swatch named by its role and its colour. */
function Swatches({ caption, swatches }: { caption: string; swatches: RoleSwatch[] }) {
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
  const colours = sets ? readyThemeColours(sets, theme) : undefined;
  return (
    <StartCard
      title={theme.name}
      says={t('{tint}, accent {accent}; {modes}', {
        tint: theme.tint,
        accent,
        modes: modesWords(t, theme.modes),
      })}
      actions={
        <mds-button variant="primary" tone="outline" label={action} onClick={onStart}></mds-button>
      }
    >
      {colours && (
        <>
          <Swatches caption={t('Backgrounds and text')} swatches={colours.grounds} />
          <Swatches caption={t('Accents')} swatches={colours.accents} />
        </>
      )}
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
      title={t('A brand colour')}
      says={t('The colour of your brand becomes the accent of a theme of yours.')}
      actions={
        <mds-button
          variant="primary"
          tone="weak"
          label={t('Start from this colour')}
          onClick={onStart}
        ></mds-button>
      }
    >
      <Field label={t('Brand colour')}>
        <ColorInput value={value} onValue={onValue} />
      </Field>
    </StartCard>
  );
}
