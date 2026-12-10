import { useEffect, useRef, useState } from 'preact/hooks';
import './introduction.css';
import { applyFrame } from '../../shared/frames/frame.js';
import { DEMO_STEPS, demoStep, type DemoReading, type DemoStep } from './demo.js';
import { msg, rich, useT } from '../../shared/i18n/i18n.js';
import { verdictLabel } from '../../shared/ui/verdict.js';
import {
  BEHAVIOR_PAGES,
  hrefOf,
  STAGES,
  type Route,
  type StageId,
} from '../../shared/routes/routes.js';
import { HeroAction, Starts, STARTS_ID } from './starts.js';
import { startMagma, type Magma } from './magma.js';
import { IT_INTRODUCTION } from './i18n-it.js';

/*
  The introduction (#693; the Start page until #1402, studio.object-model.md, section 5): no
  entity at its centre, it says what the studio is for, with no control of the stages (the rule
  read again on 2026-11-30: no control of the stages; the starts here). A hero shows it, its main
  action resuming the draft, else opening Magma's preset, and under it the starts of the work
  (starts.tsx, #1649: the view Opening went, its starts came here); then the parts of the theme,
  in the order of the stages, from Colours to the full review, each with what it is in the theme
  and the link that opens its view (vittorio, 2026-11-27, on the renders: the list, an action on
  each row, primary weak; 2026-12-10: the parts that make the theme, not the steps of a work).

  The hero says what the studio is and what it offers, beside a short play run by the engine of
  the studio (demo.ts) on a banner of a product, painted with the configuration of Magma
  drawn pale: its text pinned to pale steps and the ramp of its accent faded. Three trays come out from
  behind the banner, one at a time (vittorio, 2026-11-09):
  - the problem, over the banner: what is wrong with it;
  - the fix, under it: what the gate says of the banner, its texts, its icons and its actions
    against their floors, and a bar of the pairs brought back over theirs, while the targets and
    the ramp come back step by step, solved again and judged again at each one, as an edit on the
    pages of Colors would be;
  - fixed, under it: a smaller tray says so, with Replay.
  The trays move with the elastic easing of Magma (--ease-out-back, introduction.css); the banner stays
  where it is, its room for the trays kept above and under it, so the band never changes height.
  The play runs once, under five seconds (PLAY_MS), so it needs no pause (WCAG 2.2.2 asks one of
  what moves by itself for longer); Replay plays it again. With less motion asked it does not play
  by itself: the hero opens on the banner fixed, and Replay plays it with the trays still. The
  figures that change are hidden from assistive technologies, which would read them at every step;
  the caption, hidden from the eye, says what the play shows. The banner is a document of its own
  (hero.html, frame.ts), so its colours leave the studio alone.
*/

/**
 * How long a tray takes to come out, after the one before it went back: --duration-150 of delay
 * and --duration-500 of movement in introduction.css.
 */
export const TRAY_MS = 650;
/** How long the problem stays out, once its tray is out, to be read. */
export const PROBLEM_MS = 1100;
/** How long each step of the fix stays: the bar fills in about half a second. */
export const STEP_MS = 90;
/**
 * How long the banner stays fixed with its figures, the bar full, before the last tray says so:
 * time to read the three indicators green (vittorio, 2026-11-09). The longest hold of the play,
 * paid by the steps of the bar and the delay of the trays, so the play stays under five seconds.
 */
export const SETTLE_MS = 900;
/**
 * The whole play, from the first tray coming out to the last one out: the problem, the tray of the
 * fix, its steps after the first, the settle, the last tray. Under five seconds, so no pause, with
 * room for the timers, which run a few tens of milliseconds late at each step (measured in
 * Chromium: 4.95 s of play for 4.75 s of timings).
 */
export const PLAY_MS =
  TRAY_MS + PROBLEM_MS + TRAY_MS + (DEMO_STEPS - 1) * STEP_MS + SETTLE_MS + TRAY_MS;

/** The moments of the play: none out yet, then the tray of each. */
export type Phase = 'ready' | 'problem' | 'fixing' | 'fixed';

/** The translator of the page: its own Italian (i18n-it.ts), then the studio's. */
const useIntroT = () => useT(IT_INTRODUCTION);

/** Whether the person asked for less motion: then the play does not run by itself. */
const lessMotion = (): boolean =>
  typeof matchMedia !== 'function' || matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * What the studio offers, in the hero. Each line is true of the studio as it is, and its source is
 * the comment above it: a line the studio stops holding goes with it.
 */
export const FEATURES: string[] = [
  // the stage Themes: the colour modes each theme is used in (theme-choices.ts, `modes`)
  msg('Themes in light and dark, or in one mode of your choice'),
  // the contrast gate of the build of Magma, run on the configuration at every edit (gate.ts)
  msg('Contrast checked by itself at every edit'),
  // Palette and Contrast scales: the base colour of a family, the contrast of each step of its ramp
  msg('Colour ramps you shape step by step'),
  // the downloads (the menu of the exit, app/config-menu.tsx): the Figma tokens (DTCG), the configuration and the tokens Magma
  // builds with, the CSS tokens, a GIMP palette
  msg('Exports for Figma, the design system, CSS and GIMP'),
];

/**
 * The play: its moment and the step on screen. Each step is computed once for the page
 * (demoStep), after the paint that asked for it; while the problem is read, the steps of the fix
 * are computed ahead, one a task, so the fix keeps its time and the engine does not run while a
 * tray moves. `banner` says the banner is on screen, painted: the first tray waits for it, or it
 * would come out from behind nothing.
 */
function usePlay(banner: boolean) {
  const [phase, setPhase] = useState<Phase>(() => (lessMotion() ? 'fixed' : 'ready'));
  const [step, setStep] = useState(() => (lessMotion() ? DEMO_STEPS : 0));
  const [shown, setShown] = useState<DemoStep | undefined>();
  const compute = demoStep;

  useEffect(() => {
    const timer = setTimeout(() => setShown(compute(step)), 0);
    return () => clearTimeout(timer);
  }, [step]);

  // the first tray comes out after a paint with none out, so it moves, once the banner is there;
  // the fix after the problem
  useEffect(() => {
    if (phase === 'ready') {
      if (!banner) return;
      const timer = setTimeout(() => setPhase('problem'), 0);
      return () => clearTimeout(timer);
    }
    if (phase !== 'problem') return;
    const ahead = Array.from({ length: DEMO_STEPS }, (_, index) =>
      setTimeout(() => compute(index + 1), TRAY_MS),
    );
    const timer = setTimeout(() => setPhase('fixing'), TRAY_MS + PROBLEM_MS);
    return () => [...ahead, timer].forEach(clearTimeout);
  }, [phase, banner]);

  // the steps of the fix, the first once its tray is out, then the fixed banner a while
  useEffect(() => {
    if (phase !== 'fixing' || shown?.step !== step) return;
    const timer =
      step >= DEMO_STEPS
        ? setTimeout(() => setPhase('fixed'), SETTLE_MS)
        : setTimeout(() => setStep(step + 1), step === 0 ? TRAY_MS : STEP_MS);
    return () => clearTimeout(timer);
  }, [phase, step, shown]);

  return {
    phase,
    shown,
    replay: () => {
      setStep(0);
      setPhase('ready');
    },
  };
}

/**
 * Focus on an mds-button: it has no method for it and does not delegate the focus of its host, so
 * the native button it renders takes it.
 */
const focusButton = (host: HTMLElement | null) =>
  (host?.shadowRoot?.querySelector('button') ?? host)?.focus();

/** An indicator of the banner, a pair as the gate judges it: its Lc, and its floor. */
function Reading({ reading }: { reading: DemoReading }) {
  const { cell } = reading;
  const pass = cell.state === 'pass';
  const t = useIntroT();
  return (
    <div class="intro-reading">
      <mds-text typography="label" tag="dt" class="text-fg-muted">
        {t(reading.check.label)}
      </mds-text>
      <dd>
        <mds-text typography="h6" tag="span">{`Lc ${Math.round(cell.achieved)}`}</mds-text>
        <mds-badge
          variant={pass ? 'success' : 'error'}
          label={t(pass ? 'Meets {target}' : 'Below {target}', { target: cell.target })}
        ></mds-badge>
      </dd>
    </div>
  );
}

/**
 * The magma behind the band (magma.ts, molten stone): a canvas the hero moves while its play runs,
 * still otherwise; hidden from assistive technologies, it says nothing.
 */
function Backdrop({ moving }: { moving: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const magma = useRef<Magma | null>(null);
  useEffect(() => {
    const element = canvas.current;
    const band = element?.parentElement;
    if (!element || !band) return;
    magma.current = startMagma(element, band, band.querySelector('.intro-hero-head'));
    return () => {
      magma.current?.dispose();
      magma.current = null;
    };
  }, []);
  useEffect(() => magma.current?.move(moving), [moving]);
  return <canvas ref={canvas} class="intro-magma" aria-hidden="true"></canvas>;
}

function Hero({ onOpen }: { onOpen: (route: Route) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const stage = useRef<HTMLElement>(null);
  const replayButton = useRef<HTMLMdsButtonElement>(null);
  const replayed = useRef(false);
  const [loaded, setLoaded] = useState(0);
  const [painted, setPainted] = useState(false);
  const [height, setHeight] = useState<number | undefined>();
  const play = usePlay(painted);
  const { phase, shown } = play;
  const t = useIntroT();

  // the banner painted with the step on screen; the first paint of hero.html, once it has loaded,
  // starts the play
  useEffect(() => {
    if (!shown) return;
    const page = frame.current?.contentDocument;
    if (page?.documentElement)
      applyFrame(page, { theme: shown.theme, scheme: 'light', contrast: false, css: shown.css });
    if (loaded) setPainted(true);
  }, [shown, loaded]);

  // the frame is the banner: it takes the height of the page it holds, which its width decides.
  // CSS cannot size an iframe to its content (frame-sizing is not shipped), so the hero reads it;
  // until it does, the height of introduction.css stands
  useEffect(() => {
    const page = frame.current?.contentDocument;
    const view = page?.defaultView;
    if (!page?.body || typeof view?.ResizeObserver !== 'function') return;
    const observer = new view.ResizeObserver(() =>
      setHeight(Math.ceil(page.body.getBoundingClientRect().height) || undefined),
    );
    observer.observe(page.body);
    return () => observer.disconnect();
  }, [loaded]);

  // Replay goes back with its tray: the focus waits on the stage, and comes back to Replay when
  // the play ends there, so a keyboard never loses it
  const replay = () => {
    replayed.current = true;
    stage.current?.focus();
    play.replay();
  };
  useEffect(() => {
    if (phase !== 'fixed' || !replayed.current) return;
    replayed.current = false;
    if (document.activeElement === stage.current) focusButton(replayButton.current);
  }, [phase]);

  // a tray back behind the banner is out of reach: neither read nor focused
  const tray = (open: boolean) => ({ 'data-open': open ? '' : undefined, inert: !open });
  return (
    <section class="intro-hero" aria-labelledby="intro-title">
      {/* the magma flows while the play fixes the banner, and stands still once it is fixed */}
      <Backdrop moving={phase === 'problem' || phase === 'fixing'} />
      <div class="intro-frame intro-hero-grid">
        {/* the title and what the studio is, then what it offers, a group apart */}
        <header class="intro-hero-head">
          <div class="intro-hero-intro">
            <div class="grid gap-title-content">
              <mds-text typography="page" tag="h1" id="intro-title">
                {t('The theme of your product, readable by everyone')}
              </mds-text>
              <mds-text typography="detail" tag="p">
                {t(
                  'Magma Studio is where a product shapes its theme on Magma. You state how much contrast the text needs, and the studio picks the colours that meet it, in every theme and both modes.',
                )}
              </mds-text>
            </div>
            {/* the main action: the draft resumed, else Magma's preset (starts.tsx, #1649) */}
            <HeroAction onOpen={onOpen} />
          </div>
          <mds-list class="intro-features">
            {FEATURES.map((feature) => (
              <mds-list-item icon="mi/baseline/check-circle">{t(feature)}</mds-list-item>
            ))}
          </mds-list>
        </header>
        <figure class="intro-stage" ref={stage} tabIndex={-1} data-phase={phase}>
          <div class="intro-tray intro-tray-over intro-note" {...tray(phase === 'problem')}>
            <mds-icon
              name="mi/baseline/warning"
              class="intro-note-icon intro-note-problem"
              aria-hidden="true"
            ></mds-icon>
            <mds-text typography="detail" tag="p">
              {t(
                'The text, the icon and the main action of this banner are under their contrast targets.',
              )}
            </mds-text>
          </div>
          <iframe
            ref={frame}
            class="intro-stage-frame"
            src="hero.html"
            title={t('A banner of a product, painted with the configuration of the animation')}
            style={height ? { blockSize: `${height}px` } : undefined}
            onLoad={() => setLoaded((count) => count + 1)}
          />
          {/* what the gate says of the banner at each step of the fix: figures for the eye,
              hidden from assistive technologies, which the caption tells what the play shows */}
          <div class="intro-tray intro-tray-under" {...tray(phase === 'fixing')}>
            <dl class="intro-readings" aria-hidden="true">
              {shown?.readings.map((reading) => (
                <Reading reading={reading} />
              ))}
            </dl>
            <div class="intro-meter" aria-hidden="true">
              <mds-text typography="caption" tag="p">
                {shown && verdictLabel(t, shown.verdict)}
              </mds-text>
              <mds-progress
                progress={shown?.solved ?? 0}
                variant={shown?.tone ?? 'error'}
                size="md"
              ></mds-progress>
            </div>
          </div>
          {/* after the fix in the order of the page, so it comes out over the tray going back */}
          <div class="intro-tray intro-tray-under intro-note" {...tray(phase === 'fixed')}>
            <mds-icon
              name="mi/baseline/check-circle"
              class="intro-note-icon intro-note-fixed"
              aria-hidden="true"
            ></mds-icon>
            <mds-text typography="detail" tag="p">
              {t('The contrast issues are fixed: the gate of Magma passes.')}
            </mds-text>
            <mds-button
              ref={replayButton}
              variant="light"
              size="sm"
              icon="mi/baseline/replay"
              icon-position="right"
              onClick={replay}
              label={t('Replay')}
            ></mds-button>
          </div>
          <figcaption class="sr-only">
            {t(
              'A banner painted with the configuration Magma builds with, drawn pale: its text pinned to pale steps of its ramp, under the floors of the contrast gate, and the ramp of its accent faded, so its text, its icon and its main action read poorly. Then the studio brings both back step by step, solving the colours again at each one, until every pair the gate judges meets its floor.',
            )}
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

/** The views of the flow the introduction lists: the stages (the opening went in #1649). */
type ViewId = StageId;

/**
 * What each part of the theme is, in a sentence: the aim of the entity its view works on in the
 * object model (section 4: Famiglia, Pesi, Tema, Eccezione); the full review is no part, it judges
 * the whole theme (Verifica). The section says what the theme is made of, so a person who uses
 * Magma sees its architecture and opens the part they need (vittorio, 2026-12-10).
 */
const DOES: Record<ViewId, string> = {
  colours: msg(
    'The families of the palette, each a colour and its ramp: every colour of the theme comes from them.',
  ),
  weights: msg(
    'How much each neutral element weighs, surfaces, borders, texts and transparent roles, in light and in dark.',
  ),
  themes: msg(
    'The themes a page wears: the tint of each, its accents and its modes, chosen from the families.',
  ),
  exceptions: msg(
    'How a function shared by several components paints, in every state and on every ground: the band of the tabs, the track, the frame of the fields.',
  ),
  'full-review': msg('Judge every theme in every mode, then save or download the preset.'),
};

/**
 * The link of each part, named by the work it opens on that part, not by the view it opens
 * (vittorio, 2026-12-10, on the render of piece 3: "non tanto apri, ma l'azione correlata con
 * quello che potresti fare rispetto a quella parte del tema"). Each verb is the aim of the view in
 * the object model (section 5): Colori "regolare un colore", Pesi "bilanciare", Temi "tinta,
 * accenti e modalita'" of a theme, Eccezioni "scegliere come la funzione dipinge", Giro completo
 * "giudicare ogni tema in ogni modalita'".
 */
const ACTS: Record<ViewId, string> = {
  colours: msg('Shape the colours'),
  weights: msg('Balance the weights'),
  themes: msg('Edit the themes'),
  exceptions: msg('Decide the exceptions'),
  'full-review': msg('Check the whole theme'),
};

/** A view of the flow as the list shows it. */
export interface FlowView {
  id: ViewId;
  /** The name of the view, in English (msg). */
  label: string;
  icon: string;
  /** The caption over its name: its number, or where it stands beside the stages. */
  caption: { text: string; vars?: Record<string, number> };
  route: Route;
}

/** The views of the flow, in order: the stages of the table of the pages. */
export const FLOW: FlowView[] = STAGES.map((stage, index) => ({
  id: stage.id,
  label: stage.label,
  icon: stage.icon,
  caption: stage.numbered
    ? { text: msg('Part {number}'), vars: { number: index + 1 } }
    : { text: msg('The whole theme') },
  route: stage.route,
}));

/**
 * The parts of the theme, in the order the stages take them, one row each: its icon, its caption
 * and name, what it is in the theme, and the link that opens its view, in the primary weak tone so
 * it reads as an action without competing with Get started (vittorio, 2026-11-27). The section
 * tells the architecture of the theme a product takes from Magma, and that any part opens alone:
 * the weights with no touch to colours that already suit, or the exceptions (vittorio, 2026-12-10,
 * on the render of piece 3: "non e' tanto i passi, ma quanto le parti che compongono il tema").
 * The rows close with a rule under the last, as each opens with one, so the table stands apart
 * from the line under it (vittorio, 2026-12-10). Written in the classes of Magma.
 *
 * The icon of a stage is an mds-avatar of the primary weak tone, as the kind of a start: a colour
 * and a ground of its own; a bare mds-icon came out black, since it paints with `fill` and the
 * class of a text colour never reached it (vittorio, 2026-12-10, on the starts).
 *
 * The links are all as wide as the widest: actions of the same kind, each the work on its part,
 * on one level, not a stair from the shortest to the longest (vittorio, 2026-12-10). Each row is a
 * subgrid of the list, so the column of the links is one for all the rows, sized by the widest
 * link, and each link stretches over it.
 *
 * The four columns of a row (icon, name, sentence, link) stand side by side from
 * `--container-stage-row` of the section (its criterion in tailwind.css). Narrower, three columns:
 * the icon at the left, its gap a margin of its own; the name and the sentence one under the other
 * over the two columns beside it; the link under them in the first of the two, the column of the
 * links, at the distance of an action from its text (content-actions, vittorio, 2026-12-10 on the
 * hero). The name and the sentence span a flexible column, so they leave the width of the column
 * of the links to the links alone: at 320px the icon and the widest link take 259px of 272px. At
 * 320px a single row of four columns overflowed the page by 27px. In one row the link centres
 * itself, since mds-button sets its own `align-self` on its host.
 */
function Stages() {
  const t = useIntroT();
  return (
    <section
      class="intro-frame @container/stages grid gap-between-containers"
      aria-labelledby="intro-stages"
    >
      <header class="grid gap-title-content">
        <mds-text typography="section" tag="h2" id="intro-stages">
          {t('The parts of the theme')}
        </mds-text>
        <mds-text typography="detail" tag="p" class="max-w-text text-fg-muted">
          {t(
            'The theme your product takes from Magma is made of parts, each built on the one before. Open the one you need: if your colours already suit you, work on the weights alone, or go straight to the exceptions.',
          )}
        </mds-text>
      </header>
      {/* an li, not an mds-list-item: a list item of Magma holds text only, a row holds a title,
          a sentence and a link */}
      <ol
        class="m-0 grid list-none grid-cols-[auto_auto_minmax(0,1fr)] gap-y-inline border-b border-border-muted p-0 pb-inline @min-stage-row/stages:grid-cols-[auto_auto_minmax(0,1fr)_auto] @min-stage-row/stages:gap-x-between-containers"
        role="list"
      >
        {FLOW.map((view) => (
          <li class="col-span-full grid grid-cols-subgrid items-start border-t border-border-muted pt-inline @min-stage-row/stages:items-center">
            <mds-avatar
              icon={view.icon}
              variant="primary"
              tone="weak"
              aria-hidden="true"
              class="row-span-3 mr-between-containers @min-stage-row/stages:row-span-1 @min-stage-row/stages:mr-0"
            ></mds-avatar>
            <div class="col-span-2 grid @min-stage-row/stages:col-span-1">
              <mds-text typography="caption" tag="p" class="text-fg-muted">
                {t(view.caption.text, view.caption.vars)}
              </mds-text>
              <mds-text typography="part" tag="h3">
                {t(view.label)}
              </mds-text>
            </div>
            <mds-text
              typography="detail"
              tag="p"
              class="col-span-2 mt-title-content max-w-text @min-stage-row/stages:col-span-1 @min-stage-row/stages:mt-0"
            >
              {t(DOES[view.id])}
            </mds-text>
            <mds-button
              href={hrefOf(view.route)}
              variant="primary"
              tone="weak"
              size="sm"
              icon="mi/baseline/arrow-forward"
              icon-position="right"
              label={t(ACTS[view.id])}
              class="mt-content-actions justify-self-stretch @min-stage-row/stages:mt-0 @min-stage-row/stages:self-center"
            ></mds-button>
          </li>
        ))}
      </ol>
      {/* what stands outside the stages, as the bar holds it (Groups, the Theme section, the rules,
          shell.tsx): each a link, since on a narrow screen the bar folds them into its menu */}
      <mds-text typography="detail" tag="p" class="max-w-text text-fg-muted">
        {rich(
          t,
          'Also in the bar: {groups}, with the settings of the preset and of its groups; {theme}, where you judge the theme on a page of a product; the {rules} of Magma, read only.',
          {
            groups: <mds-link href={hrefOf({ section: 'groups' })}>{t('Groups')}</mds-link>,
            theme: (
              <mds-link href={hrefOf({ section: 'theme' })}>{t('the Theme section')}</mds-link>
            ),
            rules: (
              <mds-link href={hrefOf({ section: 'behavior', page: BEHAVIOR_PAGES[0].id })}>
                {t('rules')}
              </mds-link>
            ),
          },
        )}
      </mds-text>
    </section>
  );
}

/**
 * The introduction: the hero, the starts of the work, then the parts of the theme. `at` opens it at
 * its starts, for `#/introduction/starts` and the address of the opening; `onOpen` follows the
 * address the work goes on once a start opened it: Colours, or the page of the draft.
 */
export function IntroductionPage({
  at,
  onOpen,
}: {
  at?: 'starts';
  onOpen: (route: Route) => void;
}) {
  // opened at its starts: the section comes to the top of the page, which scrolls (jsdom has no
  // scrollIntoView). The components of the page come up after the first paint and lay it out
  // again, and before them the page may be too short to scroll: until the section stands at the
  // top of its region, it is brought there again at the next frame, for a second at most. Once
  // there, the scroll anchoring of the browser keeps it there while the hero above takes its height
  useEffect(() => {
    if (at !== 'starts') return;
    let frames = 0;
    let frame = 0;
    const bring = () => {
      const section = document.getElementById(STARTS_ID);
      const region = section?.closest('main');
      if (!section || !region) return;
      section.scrollIntoView?.({ block: 'start' });
      const margin = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      const off = section.getBoundingClientRect().top - region.getBoundingClientRect().top - margin;
      if (Math.abs(off) > 2 && frames++ < 60 && typeof requestAnimationFrame === 'function')
        frame = requestAnimationFrame(bring);
    };
    bring();
    return () => {
      if (frame && typeof cancelAnimationFrame === 'function') cancelAnimationFrame(frame);
    };
  }, [at]);
  return (
    <main class="studio-section relative grid min-h-0 flex-1 content-start gap-between-sections overflow-y-auto pb-between-sections">
      <Hero onOpen={onOpen} />
      <Starts onOpen={onOpen} />
      <Stages />
    </main>
  );
}
