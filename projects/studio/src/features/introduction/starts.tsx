import { changesOf } from '../../engine/changes.js';
import { NO_THEME_CHOICES } from '../../engine/theme-choices.js';
import { plural, useT, type T } from '../../shared/i18n/i18n.js';
import { placeOf, routeOf, STAGES, type Route } from '../../shared/routes/routes.js';
import { openMagma } from '../../state/opening.js';
import { bundled, useStudio, type StudioState } from '../../state/studio.js';
import { IT_INTRODUCTION } from './i18n-it.js';

/*
  The starts of the work, in the introduction (#1649, part of the views redone, #1632; decided on
  2026-11-30 in the research `studio-home-layout.md`, question 3: the view Opening goes, its starts
  come to the home). The main action of the hero: Resume the draft when the studio holds one, at
  the stage it was on, with a line that says how many changes and where; else Open Magma's preset,
  on Colours. The draft shows in the hero alone, never as a start.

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
