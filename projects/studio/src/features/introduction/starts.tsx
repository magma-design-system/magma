import { useMemo, useRef, useState } from 'preact/hooks';
import { READY_THEMES } from '../../engine/opening.js';
import { themeSetsOf } from '../../engine/theme-list.js';
import { plural, useT, type T } from '../../shared/i18n/i18n.js';
import { placeOf, routeOf, STAGES, type Route } from '../../shared/routes/routes.js';
import {
  BANNER_GRID,
  BrandColourBanner,
  ReadyThemeBanner,
  START_ICONS,
  StartBanner,
} from '../../shared/ui/starts.js';
import { openBrandColour, openImported, openMagma, openReadyTheme } from '../../state/opening.js';
import { bundled, say, useStudio, type StudioState } from '../../state/studio.js';
import { IT_INTRODUCTION } from './i18n-it.js';

/*
  The starts of the work, in the introduction (decided on 2026-11-30, the research
  `studio-home-layout.md` of the repository: the view Opening went, its starts came here): the
  main action of the hero, which resumes the draft when the work has one and opens Magma's
  preset when it has none, and right under the hero the section Where you start, in the column of
  the page: Magma's preset (Import a preset; Open it too, when the hero resumes the draft), a brand
  colour, the ready themes with their colours by role, each an mds-banner (shared/ui/starts.tsx;
  cards on the first render, banners all of one height since the maintainer saw it, 2026-11-30).
  Two a row where the column holds them, one under the other on a narrow window. The draft shows
  in the hero alone, never as a start.

  Every start opens a whole work: Magma's preset, a preset of a project from its file, a theme of
  the product drawn from a ready theme or a brand colour (engine/opening.ts); over work with
  changes it acts at once and keeps that work for the toast that undoes it (state/opening.ts). Its
  way out: Colours, or the stage of the draft.
*/

/** The id of the section of the starts: `#/introduction/starts` opens the page there. */
export const STARTS_ID = 'intro-starts';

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
 * The main action of the hero: with a draft (changes since the last exit), Resume the draft at
 * the stage it was on, with a line that says how many changes and where; else Open Magma's
 * preset, on Colours.
 */
export function HeroAction({ onOpen }: { onOpen: (route: Route) => void }) {
  const t = useT(IT_INTRODUCTION);
  const studio = useStudio();
  const changes = studio.changes.value.length;
  if (!changes)
    return (
      <div>
        <mds-button
          variant="light"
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
  return (
    <div class="flex flex-wrap items-center gap-inline" data-draft={changes}>
      <mds-button
        variant="light"
        icon="mi/baseline/play-arrow"
        label={t('Resume the draft')}
        onClick={() => onOpen(resume)}
      ></mds-button>
      <mds-text typography="detail" tag="p">
        {plural(
          t,
          changes,
          '{count} change, you were on {place}',
          '{count} changes, you were on {place}',
          {
            place: draftPlace(t, resume),
          },
        )}
      </mds-text>
    </div>
  );
}

/** Where you start: the starts of the work, as banners, under the hero. */
export function Starts({ onOpen }: { onOpen: (route: Route) => void }) {
  const t = useT(IT_INTRODUCTION);
  const studio = useStudio();
  const picker = useRef<HTMLInputElement>(null);
  const [brand, setBrand] = useState('#0a7c86');
  const draft = studio.changes.value.length > 0;
  const notice = studio.notice.value;
  // the colours of the ready themes, as the preset Magma ships them makes them
  const sets = useMemo(() => themeSetsOf(bundled()).sets, []);
  const toColours = () => onOpen(STAGES[0].route);
  return (
    <section
      id={STARTS_ID}
      class="intro-frame @container/starts grid scroll-mt-inset gap-between-containers"
      aria-labelledby="intro-starts-title"
    >
      <header class="grid gap-title-content">
        <mds-text typography="section" tag="h2" id="intro-starts-title">
          {t('Where you start')}
        </mds-text>
        <mds-text typography="detail" tag="p" class="max-w-text text-fg-muted">
          {draft
            ? t('Open another work: the toast that follows brings your draft back.')
            : t(
                'Open the preset to work on. Your changes stay in this browser as a draft until you save or download it.',
              )}
        </mds-text>
      </header>
      {/* what kept a preset from opening: a file the schema refuses */}
      {notice && (
        <mds-banner variant="error" class="max-w-text">
          {say(t, notice)}
        </mds-banner>
      )}
      <div class={BANNER_GRID}>
        <StartBanner
          icon={START_ICONS.preset}
          headline={t("Magma's preset")}
          actions={
            <>
              {/* with no draft, the hero opens it: here the import alone */}
              {draft && (
                <mds-button
                  slot="action"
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
                slot="action"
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
            {t('The one Magma builds with: its families, its weights and its themes.')}{' '}
            {t('Or the preset of a project of yours, from its JSON file.')}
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
        </StartBanner>
        <BrandColourBanner
          value={brand}
          onValue={setBrand}
          onStart={() => {
            openBrandColour(studio, brand);
            toColours();
          }}
        />
        {READY_THEMES.map((theme) => (
          <ReadyThemeBanner
            theme={theme}
            sets={sets}
            action={t('Start from {theme}', { theme: theme.name })}
            onStart={() => {
              openReadyTheme(studio, theme);
              toColours();
            }}
          />
        ))}
      </div>
    </section>
  );
}
