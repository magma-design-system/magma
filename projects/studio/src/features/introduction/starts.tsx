import type { ComponentChildren } from 'preact';
import { useMemo, useRef, useState } from 'preact/hooks';
import { COLOR_MODES } from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';
import { changesOf } from '../../engine/changes.js';
import {
  BRAND_BASE,
  groundsWarmth,
  READY_THEMES,
  readyThemeColours,
  type GroundsWarmth,
  type ReadyTheme,
  type RoleSwatch,
} from '../../engine/opening.js';
import { NO_THEME_CHOICES } from '../../engine/theme-choices.js';
import { themeSetsOf, type ThemeSets } from '../../engine/theme-list.js';
import { msg, plural, useT, type T } from '../../shared/i18n/i18n.js';
import { ColorInput, Field } from '../../shared/magma/magma.js';
import { placeOf, routeOf, STAGES, type Route } from '../../shared/routes/routes.js';
import { openBrandColour, openImported, openMagma, openReadyTheme } from '../../state/opening.js';
import { bundled, say, useStudio, type StudioState } from '../../state/studio.js';
import { IT_INTRODUCTION } from './i18n-it.js';

/*
  The starts of the work, in the introduction (#1649, part of the views redone, #1632; decided on
  2026-11-30 in the research `studio-home-layout.md`, question 3: the view Opening goes, its starts
  come to the home). The main action of the hero: Resume the draft when the studio holds one, at
  the stage it was on, with a line that says how many changes and where; else Open Magma's preset,
  on Colours. The draft shows in the hero alone, never as a start.

  Right under the hero, the section Choose where to start (`Starts`, in the column of the page), in
  the order of the work of a product: a brand colour, the ready themes, a warmer and a cooler one
  by their grounds, with their colours by role, and last Magma's preset with Import a preset (and
  Open it too, when the hero resumes the draft). Each card says how it starts the theme of the
  product (vittorio, 2026-12-10, on the render of piece 2: "scegli da dove partire, ogni card
  dovrebbe spiegare di iniziare a costruire il tema"; the preset of Magma last; business and
  editorial told apart by their grounds). Each start is an mds-card, its header the icon of its
  kind in an mds-avatar (a colour and a ground of its own) and the title, its content what it holds, its footer its action. Two a row where the
  section holds them (`--container-two-cards`), in rows as tall as the tallest (`auto-rows-fr`),
  each card the height of its row, so the footers line up (the maintainer, 2026-11-30, on the
  renders of the trial branch); one under the other on a narrow window, each its own height.
  Every start opens a whole work: Magma's preset, a preset of a project from its file, a theme of
  the product drawn from a ready theme or a brand colour (engine/opening.ts); over work with
  changes it acts at once and keeps that work for the toast that undoes it (state/opening.ts).
  Its way out: Colours.

  A draft is the preset being edited, kept in the browser over a reload (GLOSSARY.md, `draft`):
  the studio holds one when its preset is not Magma's as it ships, with changes since the last
  exit or none. A product preset taken out by the exit has no changes and is still the work: its
  main action resumes it, and never opens Magma's preset over it, which would take its place
  with no toast to undo it (state/opening.ts keeps the work only when it had changes).
*/

/** Magma's preset as it ships, with no choice of the themes: the work of a studio with no draft. */
const magma = () => ({ config: bundled(), choices: NO_THEME_CHOICES });

/** Whether the studio holds a draft: a preset other than Magma's, with changes or none. */
export function hasDraft(studio: StudioState): boolean {
  if (studio.changes.value.length) return true;
  const now = { config: studio.config.value, choices: studio.themeChoices.value };
  return changesOf(magma(), now).length > 0;
}

/** Where the draft resumes: the page of the work it was on, or Colours. */
export function draftRoute(studio: StudioState): Route {
  // an address of today, or one the router takes to the view that replaced it (routes.ts, ALIASES)
  const place = studio.workPlace.value;
  return (place ? routeOf(place) : undefined) ?? STAGES[0].route;
}

/** The name of where the draft resumes: its stage, or the stage of the page beside one it was on. */
export function draftPlace(t: T, route: Route): string {
  return t(placeOf(route)?.stage.label ?? STAGES[0].label);
}

/**
 * The main action of the hero. With a draft, Resume the draft at the stage it was on, and beside
 * it how many changes since the last exit and where; else Open Magma's preset, on Colours. Light,
 * as the actions of a band painted with the accent (the coloured intro band of the introduction),
 * and large: a white button of the default size among the white texts and ticks of the band got
 * lost (vittorio, 2026-12-04, on the render of piece 1: "bisognerebbe aumentare la taglia").
 */
export function HeroAction({ onOpen }: { onOpen: (route: Route) => void }) {
  const t = useT(IT_INTRODUCTION);
  const studio = useStudio();
  if (!hasDraft(studio))
    return (
      <div>
        <mds-button
          variant="light"
          size="lg"
          icon="mi/baseline/arrow-forward"
          icon-position="right"
          label={t("Open Magma's preset")}
          onClick={() => {
            openMagma(studio);
            onOpen(STAGES[0].route);
          }}
        ></mds-button>
      </div>
    );
  const resume = draftRoute(studio);
  const place = draftPlace(t, resume);
  const changes = studio.changes.value.length;
  return (
    <div class="flex flex-wrap items-center gap-inline">
      <mds-button
        variant="light"
        size="lg"
        icon="mi/baseline/arrow-forward"
        icon-position="right"
        label={t('Resume the draft')}
        onClick={() => onOpen(resume)}
      ></mds-button>
      <mds-text typography="detail" tag="p">
        {changes
          ? plural(
              t,
              changes,
              '{count} change, you were on {place}',
              '{count} changes, you were on {place}',
              {
                place,
              },
            )
          : t('No changes since the last exit, you were on {place}', { place })}
      </mds-text>
    </div>
  );
}

/** The id of the section of the starts: `#/introduction/starts` opens the page there. */
export const STARTS_ID = 'intro-starts';

/** The icons of the starts: a preset, a colour, a theme. */
const START_ICONS = {
  preset: 'mi/baseline/inventory-2',
  colour: 'mi/baseline/colorize',
  theme: 'mi/baseline/theater-comedy',
} as const;

/** The modes of a theme, in words that follow a noun: `in light and dark`. */
function modesWords(t: T, modes: readonly string[]): string {
  if (modes.length === COLOR_MODES.length) return t('in light and dark');
  return t(modes[0] === 'light' ? 'in light only' : 'in dark only');
}

/** How a ready theme starts the theme of the product, by how its grounds read beside the others. */
const READY_SAYS: Record<GroundsWarmth | 'none', string> = {
  warmer: msg(
    'Start your theme from a ready theme with warmer grounds, {modes}: you work on a copy of it.',
  ),
  cooler: msg(
    'Start your theme from a ready theme with cooler grounds, {modes}: you work on a copy of it.',
  ),
  none: msg('Start your theme from a ready theme of Magma, {modes}: you work on a copy of it.'),
};

/** A start as a card: its icon and title, what it holds, its actions at its foot. */
function StartCard({
  icon,
  title,
  children,
  actions,
}: {
  icon: string;
  title: string;
  children: ComponentChildren;
  actions: ComponentChildren;
}) {
  return (
    <mds-card class="h-full">
      <mds-card-header>
        <div class="flex flex-wrap items-center gap-inline">
          {/* the kind of the start, an icon with a colour and a ground of its own: an mds-avatar
              of an entity that is not a person (its usage); a bare mds-icon painted black, since
              it takes `fill`, not `color` (vittorio, 2026-12-10, on the render of piece 2) */}
          <mds-avatar icon={icon} variant="primary" tone="weak" aria-hidden="true"></mds-avatar>
          <mds-text typography="h5" tag="h3">
            {title}
          </mds-text>
        </div>
      </mds-card-header>
      <mds-card-content class="grid content-start gap-between-fields">{children}</mds-card-content>
      <mds-card-footer>
        <div class="flex flex-wrap justify-end gap-inline">{actions}</div>
      </mds-card-footer>
    </mds-card>
  );
}

/**
 * A row of colours by role, under its caption: each an mds-swatch named by its role and its
 * value, a square as the steps of a set (the trial drew rounded squares, the maintainer's choice),
 * at the distance of the markers (rhythm between-markers, #1626), with the tooltip Magma gives a
 * row of swatches so the pointer and the keyboard both read each name.
 */
function Swatches({ caption, swatches }: { caption: string; swatches: RoleSwatch[] }) {
  return (
    <div class="grid gap-title-content">
      <mds-text typography="label" tag="p">
        {caption}
      </mds-text>
      <div class="flex flex-wrap items-center gap-between-markers">
        {swatches.map(({ role, hex }) => (
          <mds-swatch shape="square" size="lg" color={hex} label={role} tooltip></mds-swatch>
        ))}
      </div>
    </div>
  );
}

/**
 * A ready theme Magma ships: how it starts the theme of the product, its grounds warmer or cooler
 * than the other's, in its modes; its colours by role in light (its grounds and texts, its
 * accents); its start.
 */
function ReadyThemeCard({
  theme,
  sets,
  warmth,
  onStart,
}: {
  theme: ReadyTheme;
  /** The role sets of Magma's preset, which the ready themes come with: their colours. */
  sets: ThemeSets | null;
  /** How its grounds read beside those of the other ready themes, if they tell apart. */
  warmth: GroundsWarmth | undefined;
  onStart: () => void;
}) {
  const t = useT(IT_INTRODUCTION);
  const colours = sets && readyThemeColours(sets, theme);
  return (
    <StartCard
      icon={START_ICONS.theme}
      title={theme.name}
      actions={
        <mds-button
          variant="primary"
          tone="weak"
          label={t('Start from {theme}', { theme: theme.name })}
          onClick={onStart}
        ></mds-button>
      }
    >
      <mds-text typography="detail" tag="p">
        {t(READY_SAYS[warmth ?? 'none'], { modes: modesWords(t, theme.modes) })}
      </mds-text>
      {colours && (
        <>
          <Swatches caption={t('Backgrounds and text')} swatches={colours.grounds} />
          <Swatches caption={t('Accents')} swatches={colours.accents} />
        </>
      )}
    </StartCard>
  );
}

/** Choose where to start: the starts of the work, as cards, under the hero. */
export function Starts({ onOpen }: { onOpen: (route: Route) => void }) {
  const t = useT(IT_INTRODUCTION);
  const studio = useStudio();
  const picker = useRef<HTMLInputElement>(null);
  const [brand, setBrand] = useState('#0a7c86');
  // with a draft the hero resumes it, so Magma's preset opens from its card; over changes the
  // toast that follows an opening brings them back (state/opening.ts), over a preset taken out by
  // the exit there is nothing to bring back
  const draft = hasDraft(studio);
  const changes = studio.changes.value.length > 0;
  const notice = studio.notice.value;
  // the colours of the ready themes, as the preset Magma ships makes them, and which has the warmer
  // grounds
  const sets = useMemo(() => themeSetsOf(bundled()).sets, []);
  const warmth = useMemo(() => (sets ? groundsWarmth(sets) : new Map()), [sets]);
  const toColours = () => onOpen(STAGES[0].route);
  return (
    <section
      id={STARTS_ID}
      class="intro-frame @container/starts grid scroll-mt-inset gap-between-containers"
      aria-labelledby="intro-starts-title"
    >
      <header class="grid gap-title-content">
        <mds-text typography="section" tag="h2" id="intro-starts-title">
          {t('Choose where to start')}
        </mds-text>
        <mds-text typography="detail" tag="p" class="max-w-text text-fg-muted">
          {changes
            ? t('Each start begins another work: the toast that follows brings your draft back.')
            : t(
                'Each start begins the theme of your product, which you then build stage by stage. Your changes stay in this browser as a draft until you save or download it.',
              )}
        </mds-text>
      </header>
      {/* what kept a preset from opening: a file the schema refuses */}
      {notice && (
        <mds-banner variant="error" class="max-w-text">
          {say(t, notice)}
        </mds-banner>
      )}
      {/* rows as tall as the tallest only side by side, where the footers line up; one under the
          other each card keeps its own height */}
      <div class="grid items-stretch gap-between-containers @min-two-cards/starts:auto-rows-fr @min-two-cards/starts:grid-cols-2">
        <StartCard
          icon={START_ICONS.colour}
          title={t('A brand colour')}
          actions={
            <mds-button
              variant="primary"
              tone="weak"
              label={t('Start from this colour')}
              onClick={() => {
                openBrandColour(studio, brand);
                toColours();
              }}
            ></mds-button>
          }
        >
          <mds-text typography="detail" tag="p">
            {t(
              'Start your theme from the colour of your brand: it becomes its accent, on the grounds of {theme}.',
              { theme: BRAND_BASE.name },
            )}
          </mds-text>
          <Field label={t('Brand colour')}>
            <ColorInput value={brand} onValue={setBrand} />
          </Field>
        </StartCard>
        {READY_THEMES.map((theme) => (
          <ReadyThemeCard
            theme={theme}
            sets={sets}
            warmth={warmth.get(theme.name)}
            onStart={() => {
              openReadyTheme(studio, theme);
              toColours();
            }}
          />
        ))}
        {/* last: the preset Magma builds with, or one of a project from its file */}
        <StartCard
          icon={START_ICONS.preset}
          title={t("Magma's preset")}
          actions={
            <>
              {/* with no draft, the hero opens it: here the import alone */}
              {draft && (
                <mds-button
                  variant="primary"
                  tone="weak"
                  label={t("Open Magma's preset")}
                  onClick={() => {
                    openMagma(studio);
                    toColours();
                  }}
                ></mds-button>
              )}
              <mds-button
                variant="dark"
                tone="outline"
                icon="mi/baseline/upload-file"
                label={t('Import a preset')}
                onClick={() => picker.current?.click()}
              ></mds-button>
            </>
          }
        >
          <mds-text typography="detail" tag="p">
            {t(
              'Start from the preset Magma builds with: its families, its weights and its themes. Or import the preset of a project of yours, from its JSON file.',
            )}
          </mds-text>
          <input
            ref={picker}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={async (event) => {
              const field = event.target as HTMLInputElement;
              const file = field.files?.[0];
              field.value = '';
              if (file && (await openImported(studio, file))) toColours();
            }}
          />
        </StartCard>
      </div>
    </section>
  );
}
