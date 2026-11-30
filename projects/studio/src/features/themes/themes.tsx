import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { ColorMode } from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';
import { semantic } from '@maggioli-design-system/design-tokens/semantic.config';
import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs';
import { resolveBaseColor } from '../../engine/families.js';
import type { GateTheme } from '../../engine/gate.js';
import {
  accentChoices,
  accentSample,
  keyColours,
  themeColours,
  themeRows,
  themeSetsOf,
  tintChoices,
  type ThemeKind,
  type ThemeRow,
  type ThemeSets,
} from '../../engine/theme-list.js';
import type { ThemeChoices } from '../../engine/theme-choices.js';
import { ACCENT_ROLES, accentOfTheme } from '../../engine/themes.js';
import { cellsOfTheme, touchedPairs } from '../../engine/touched.js';
import { Check, Field, Select, TextInput } from '../../shared/magma/magma.js';
import { msg, plural, rich, useT, type T } from '../../shared/i18n/i18n.js';
import { hrefOf, stageOf, themeRoute } from '../../shared/routes/routes.js';
import { ThemeScene } from '../../shared/ui/theme-scene.js';
import { modesWords, START_ICONS, StartBanner, ThemeColours } from '../../shared/ui/starts.js';
import { TouchedPairs } from '../../shared/ui/touched-pairs.js';
import { GateBadge, ThemeVerdict } from '../../shared/ui/verdict.js';
import { selectFamily } from '../../state/palette.js';
import { useStudio } from '../../state/studio.js';
import { setThemeAccent, setThemeModes, setThemeName } from '../../state/theme-choices.js';
import { deleteTheme, moveTheme } from '../../state/themes.js';
import { NewThemeDialog } from './new-theme.js';
import { IT_THEMES } from './i18n-it.js';
import './themes.css';

/*
  The stage Themes (#1404; the Themes page of the Colors section until then): the theme at the
  centre, its tint, its accents and its modes judged on the scene (studio.object-model.md, section
  5, "3. Temi"). Its layout decided on 2026-11-30 (`.claude/research/studio-themes-layout.md` of
  the repository, the four questions, all as proposed, then the notes on the first render): the
  workspace of Colours (style.css, `.studio-workspace`), the list | the controls of the theme, a
  column of a form that scrolls | the scene, the widest, fluid, fixed while the controls scroll,
  with its mode, More contrast and Phone width; under the desktop one region at a time from an
  mds-tab-bar at the bottom, Themes, Edit, Scene, the scene drawn there too. All the themes is the
  first state (`#/themes`, the address with no theme): the themes as the banners of the home, with
  their verdict per mode and a link to the Theme section; a theme opens at `#/themes/<name>`. The
  list holds each theme as an mds-entity, its key colours and its actions; the fields stand in two
  sections, The theme and Accents. A new theme is added from New theme, a dialog with the two
  starts of a theme (new-theme.tsx; the opening until 2026-11-30). The other themes speak only
  when one breaks: the toast of the shell (app/shell.tsx, BrokenThemes). Until Magma has a list and
  detail (#1262) and the workspace layout (#1488), these are its proposals.
*/

/** The title of the theme at the centre: the actions of the list give it the focus. */
const THEME_TITLE = 'themes-theme-title';

/** The colour modes a theme can be used in (#1274), as its select offers them. */
const MODE_CHOICES: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'light dark', label: msg('Light and dark') },
  { value: 'light', label: msg('Light only') },
  { value: 'dark', label: msg('Dark only') },
];

/** The groups of the list, in its order: the themes Magma ships (the base first), the product's. */
const LIST_GROUPS: ReadonlyArray<{ kinds: ThemeKind[]; title: string }> = [
  { kinds: ['base', 'ready'], title: msg('Ready themes') },
  { kinds: ['product'], title: msg('Themes of the product') },
];

/** What a theme is, under its name. */
const KIND_LINE: Record<ThemeKind, string> = {
  base: msg('The base theme: the page wears it with no {attribute}, in {root}.'),
  ready: msg('A ready theme Magma ships: a page wears it with {attribute}.'),
  product: msg('A theme of the product: a page wears it with {attribute}.'),
};

/** The label of an accent role in its field: `ai` is an acronym. */
const ACCENT_LABEL: Record<string, string> = { accent: msg('Accent'), ai: msg('AI accent') };

/** The address a theme is opened at: its name, or its family while its name cannot be used. */
const keyOf = (row: ThemeRow): string => (row.nameProblem ? row.family : row.name);

/** The regions of a narrow window: the list (or all the themes), the controls, the scene. */
type Region = 'list' | 'edit' | 'scene';

/** The items of the tab bar of a narrow window, in its order. */
const REGIONS: ReadonlyArray<{ id: Region; label: string; icon: string }> = [
  { id: 'list', label: msg('Themes'), icon: 'mi/baseline/list' },
  { id: 'edit', label: msg('Edit'), icon: 'mi/baseline/tune' },
  { id: 'scene', label: msg('Scene'), icon: 'mi/baseline/visibility' },
];

/** The accents a theme points at, by role (`variant-<name>`). */
const accentsOf = (family: string, choices: ThemeChoices): Record<string, string> =>
  Object.fromEntries(ACCENT_ROLES.map((role) => [role, accentOfTheme(family, role, choices)]));

/** The mode a theme is shown in at a glance: light, unless it is used in dark alone. */
const modeOf = (row: ThemeRow): ColorMode => row.modes[0] ?? 'light';

export function ThemesPage({
  theme: asked,
  onTheme,
}: {
  /** The theme the address names, by its name (or its family); none: all the themes. */
  theme?: string;
  /** The address of the theme at the centre changed (a new name, a theme opened): written in place. */
  onTheme: (theme: string) => void;
}) {
  const t = useT(IT_THEMES);
  const studio = useStudio();
  const config = studio.config.value;
  const json = studio.json.value;
  const choices = studio.themeChoices.value;
  const report = studio.report.value;
  const scene = studio.scene.value;
  const [adding, setAdding] = useState(false);
  // the theme opened from the warning of the list, its pairs in view
  const [pairsOf, setPairsOf] = useState<string | null>(null);
  const menu = useRef<HTMLMdsDropdownElement>(null);

  // the role sets of the families, solved by the real generator on the preset
  const generated = useMemo(() => themeSetsOf(config), [json]);
  const rows = useMemo(
    () => (generated.color ? themeRows(config, generated.color, choices) : []),
    [generated, choices],
  );
  // the theme the address names: by its name, a name that can be used first (two themes meet on a
  // name only while one of them cannot use it), else by its family; none, all the themes, the first
  // state of the stage (decided on 2026-11-30)
  const current =
    asked === undefined
      ? undefined
      : (rows.find((row) => !row.nameProblem && row.name === asked) ??
        rows.find((row) => row.name === asked || row.family === asked));
  const overview = !current;
  const [region, setRegion] = useState<Region>(overview ? 'list' : 'edit');
  // the theme last at the centre: Edit and Scene, chosen over all the themes, open it again
  const last = useRef<string | undefined>(undefined);
  if (current) last.current = keyOf(current);
  const gate = current && report.themes.find((one) => one.family === current.family);
  const pairs = useMemo(
    () => (current ? touchedPairs(report, cellsOfTheme(report, current.name)) : undefined),
    [report, current?.name],
  );
  const withPairs = !!current && pairsOf === current.name;

  // a theme opened with its pairs in view: its detail comes to the top of the controls (jsdom has
  // no scrollIntoView)
  useEffect(() => {
    if (withPairs) document.getElementById('touched-pairs')?.scrollIntoView?.({ block: 'start' });
  }, [withPairs, current?.name]);

  const closeMenu = () => {
    if (menu.current) menu.current.visible = false;
  };
  /** A theme opened from the list or from all the themes: on a narrow window, its controls. */
  const opened = (row: ThemeRow | undefined, pairsInView = false) => {
    setPairsOf(row && pairsInView ? row.name : null);
    setRegion(row ? 'edit' : 'list');
  };
  /** An item of the tab bar: Edit and Scene, chosen over all the themes, open the last theme. */
  const chooseRegion = (next: Region) => {
    if (next !== 'list' && overview && rows[0]) onTheme(last.current ?? keyOf(rows[0]));
    setRegion(next);
  };
  // where a narrow window shows each region (one at a time); from the desktop all of them
  const shows = (one: Region) => (overview ? one === 'list' : one === region);

  // the container of the layout, apart from its grid: a container cannot query itself
  return (
    <div class="@container/workspace h-full">
      <div
        class="studio-workspace grid h-full grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)]"
        data-region={overview ? 'overview' : region}
      >
        <ThemeList
          t={t}
          rows={rows}
          report={report}
          sets={generated.sets}
          choices={choices}
          current={current}
          narrow={!overview && region === 'list'}
          onOpen={opened}
          onNew={() => setAdding(true)}
        />
        {overview ? (
          <main
            class="min-h-0 overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:col-span-2"
            aria-labelledby="themes-title"
            data-themes-region="overview"
          >
            {/* the head of the view: its title with the verdict of the contrast check beside it */}
            <header class="mb-between-groups grid gap-title-content">
              <div class="flex flex-wrap items-center gap-inline">
                <mds-text id="themes-title" typography="page" tag="h1">
                  {t(stageOf('themes').label)}
                </mds-text>
                <GateBadge verdict={report.verdict} />
              </div>
              <mds-text typography="detail" tag="p" class="max-w-text text-fg-muted">
                {t(
                  'The themes of the preset, with their colours and the verdict in every mode. Choose one to adjust it.',
                )}
              </mds-text>
            </header>
            {generated.error && (
              <mds-banner variant="error" headline={t('The preset generates no theme')}>
                {generated.error}
              </mds-banner>
            )}
            {generated.sets && (
              <AllThemes
                t={t}
                rows={rows}
                report={report}
                sets={generated.sets}
                choices={choices}
                onOpen={opened}
              />
            )}
          </main>
        ) : (
          <>
            <main
              class={
                shows('edit')
                  ? 'relative grid min-h-0 content-start gap-between-sections overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:pe-300'
                  : 'relative grid min-h-0 content-start gap-between-sections overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:pe-300 @max-desktop/workspace:hidden'
              }
              aria-labelledby={THEME_TITLE}
              data-themes-region="edit"
            >
              {/* the head of the theme: its name, what it is, its actions and the verdict of the
                  check, then what a page wears, its verdict per mode and its pairs */}
              <header class="grid gap-title-content">
                <div class="flex flex-wrap items-center gap-inline">
                  <mds-text
                    id={THEME_TITLE}
                    typography="page"
                    tag="h1"
                    tabIndex={-1}
                    class="min-w-0 wrap-anywhere focus-visible:outline-(--magma-outline-focus) focus-visible:outline-offset-(--magma-outline-focus-offset)"
                  >
                    {current.name}
                  </mds-text>
                  <KindBadge t={t} kind={current.kind} />
                  {/* the actions of the theme in its menu, Delete last (actions.md,
                      destructive-in-menu); the base theme is :root and has none */}
                  {current.kind !== 'base' && (
                    <mds-button
                      id="themes-theme-actions"
                      type="button"
                      icon="mi/baseline/more-vert"
                      variant="dark"
                      tone="text"
                      aria-label={t('Actions of {theme}', { theme: current.name })}
                    ></mds-button>
                  )}
                  <GateBadge verdict={report.verdict} />
                </div>
                <mds-text typography="detail" tag="p" class="max-w-text text-fg-muted">
                  {rich(t, KIND_LINE[current.kind], {
                    attribute: <code>{`data-theme-name="${current.name}"`}</code>,
                    root: <code>{':root'}</code>,
                  })}
                </mds-text>
                <ThemeVerdict theme={gate} />
                <TouchedPairs pairs={pairs} whole opened={withPairs || undefined} />
              </header>
              {generated.error && (
                <mds-banner variant="error" headline={t('The preset generates no theme')}>
                  {generated.error}
                </mds-banner>
              )}
              {generated.sets && (
                <section
                  class="grid content-start gap-between-sections"
                  aria-labelledby={THEME_TITLE}
                >
                  <ThemeFields
                    t={t}
                    config={config}
                    sets={generated.sets}
                    rows={rows}
                    theme={current}
                    onRenamed={(name) => onTheme(name)}
                  />
                </section>
              )}
              {current.kind !== 'base' && (
                <mds-dropdown
                  ref={menu}
                  target="#themes-theme-actions"
                  placement="bottom-start"
                  strategy="fixed"
                >
                  <div class="studio-dropdown">
                    <mds-button
                      type="button"
                      icon="mi/baseline/delete"
                      variant="error"
                      tone="text"
                      class="studio-menu-link"
                      label={t('Delete theme')}
                      onClick={() => {
                        closeMenu();
                        deleteTheme(studio, current.family);
                        onTheme('');
                      }}
                    ></mds-button>
                  </div>
                </mds-dropdown>
              )}
            </main>
            {/* the scene: the rest of the width, fixed while the controls scroll; on a narrow
                window the third region (it was not drawn there until 2026-11-30) */}
            <aside
              class={
                shows('scene')
                  ? 'min-h-0 overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:ps-300'
                  : 'min-h-0 overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections @min-desktop/workspace:ps-300 @max-desktop/workspace:hidden'
              }
              aria-label={t('The scene of the product')}
              data-themes-region="scene"
            >
              <SceneBeside t={t} theme={current} css={scene?.css} />
            </aside>
          </>
        )}
      </div>
      {/* the regions of a narrow window, one at a time: the bar stands fixed at the bottom of the
          window (mds-tab-bar), the layout keeps its height free (style.css, .studio-workspace) */}
      <div class="@min-desktop/workspace:hidden">
        <mds-tab-bar>
          {REGIONS.map((one) => (
            <mds-tab-bar-item
              icon={one.icon}
              label={t(one.label)}
              data-region={one.id}
              selected={overview ? one.id === 'list' : one.id === region}
              onmdsTabBarItemSelect={() => chooseRegion(one.id)}
            ></mds-tab-bar-item>
          ))}
        </mds-tab-bar>
      </div>
      {adding && (
        <NewThemeDialog
          t={t}
          onAdded={(theme) => {
            setRegion('edit');
            onTheme(theme);
          }}
          onClose={() => setAdding(false)}
        />
      )}
    </div>
  );
}

/** What a theme is, as a badge beside its name: the product's need none. */
function KindBadge({ t, kind }: { t: T; kind: ThemeKind }) {
  if (kind === 'base') return <mds-badge variant="dark" tone="weak" label={t('base')}></mds-badge>;
  if (kind === 'ready')
    return <mds-badge variant="dark" tone="weak" label={t('ready')}></mds-badge>;
  return null;
}

/** The pairs of a theme under their floor, mode by mode, in words: the warning of its row. */
function failingWords(t: T, gate: GateTheme | undefined): string | undefined {
  if (!gate) return undefined;
  const parts = (['light', 'dark'] as const)
    .filter((mode) => gate.failing[mode] > 0)
    .map((mode) =>
      plural(
        t,
        gate.failing[mode],
        '{mode}: {count} pair under its floor',
        '{mode}: {count} pairs under their floor',
        { mode: t(mode === 'light' ? 'Light' : 'Dark') },
      ),
    );
  return parts.length ? parts.join('; ') : undefined;
}

/**
 * The themes of the preset, the ready ones then the product's (decided on 2026-11-30, after the
 * first render): New theme, All the themes, then each theme an mds-entity, its name, its key
 * colours in its detail (its background, its text, its accents), and in its actions the one that
 * opens it and, only when it has pairs under their floor, a warning that says how many and in
 * which mode and opens it with its pairs in view. The theme at the centre takes the wash of the
 * accent (--mds-entity-background, a public property of mds-entity, themes.css) and aria-current.
 * The verdict per mode stands in the head of the theme and on all the themes, not here.
 */
function ThemeList({
  t,
  rows,
  report,
  sets,
  choices,
  current,
  narrow,
  onOpen,
  onNew,
}: {
  t: T;
  rows: ThemeRow[];
  report: ReturnType<typeof useStudio>['report']['value'];
  sets: ThemeSets | null;
  choices: ThemeChoices;
  current: ThemeRow | undefined;
  /** A narrow window shows the list: its region is the one chosen in the tab bar. */
  narrow: boolean;
  onOpen: (row: ThemeRow | undefined, pairsInView?: boolean) => void;
  /** New theme: the dialog of the starts of a theme. */
  onNew: () => void;
}) {
  return (
    <aside
      id="themes-list"
      class={
        narrow
          ? 'grid min-h-0 content-start gap-between-fields overflow-y-auto px-(--magma-width-page-gutter) py-inset @min-desktop/workspace:border-e @min-desktop/workspace:border-border-muted'
          : 'grid min-h-0 content-start gap-between-fields overflow-y-auto px-(--magma-width-page-gutter) py-inset @min-desktop/workspace:border-e @min-desktop/workspace:border-border-muted @max-desktop/workspace:hidden'
      }
      aria-label={t('The themes of the preset')}
      data-themes-region="list"
    >
      {/* a new theme, from a ready theme or a brand colour, added in a dialog without leaving the
        stage (2026-11-30): the main action of the list, a part of the page (actions.md,
        part-primary) */}
      <mds-button
        type="button"
        icon="mi/baseline/add"
        variant="primary"
        tone="outline"
        class="w-full"
        label={t('New theme')}
        onClick={onNew}
      ></mds-button>
      {/* the first state of the stage, at the top of the list, marked as the theme open is */}
      <div class="[--mds-button-label-transform:none]">
        <mds-button
          href={hrefOf(themeRoute())}
          icon="mi/baseline/grid-view"
          variant="dark"
          tone={current ? 'text' : 'weak'}
          aria-current={current ? undefined : 'page'}
          class="w-full justify-start"
          label={t('All the themes')}
          onClick={() => onOpen(undefined)}
        ></mds-button>
      </div>
      {LIST_GROUPS.map((group) => {
        const themes = rows.filter((row) => group.kinds.includes(row.kind));
        if (!themes.length) return null;
        return (
          <div class="grid gap-inline">
            <mds-text typography="part" tag="h2">
              {t(group.title)}
            </mds-text>
            <ul class="m-0 grid list-none gap-inline p-0">
              {themes.map((row) => {
                const here = row.family === current?.family;
                const warning = failingWords(
                  t,
                  report.themes.find((one) => one.family === row.family),
                );
                const href = hrefOf(themeRoute(keyOf(row)));
                return (
                  <li>
                    <mds-entity
                      class="themes-entity"
                      aria-current={here ? 'true' : undefined}
                      data-theme={row.name}
                    >
                      <mds-text typography="part" tag="span">
                        {row.name}
                      </mds-text>
                      {sets && (
                        // the colours the theme is told by: data, named in their titles
                        <span slot="detail" class="flex gap-100" aria-hidden="true">
                          {keyColours(
                            sets,
                            row.family,
                            accentsOf(row.family, choices),
                            modeOf(row),
                          ).map(({ role, hex }) => (
                            <span
                              class="themes-key-swatch"
                              style={{ background: hex }}
                              title={`${role} ${hex}`}
                              data-role={role}
                            ></span>
                          ))}
                        </span>
                      )}
                      {row.nameProblem && (
                        <mds-text slot="detail" typography="caption" tag="p" class="text-fg-muted">
                          {t('Not painted until it has a name it can use')}
                        </mds-text>
                      )}
                      {warning && (
                        <mds-button
                          slot="action"
                          href={href}
                          variant="warning"
                          tone="weak"
                          icon="mi/baseline/warning"
                          aria-label={warning}
                          title={warning}
                          data-warning
                          onClick={() => onOpen(row, true)}
                        ></mds-button>
                      )}
                      <mds-button
                        slot="action"
                        href={href}
                        variant="dark"
                        tone="text"
                        icon="mi/baseline/arrow-forward"
                        aria-label={t('Open {theme}', { theme: row.name })}
                        title={t('Open {theme}', { theme: row.name })}
                        onClick={() => onOpen(row)}
                      ></mds-button>
                    </mds-entity>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </aside>
  );
}

/**
 * All the themes, the first state of the stage (decided on 2026-11-30, question 2): each theme a
 * banner as the starts of the home (shared/ui/starts.tsx): its tint, its accent and its modes, its
 * verdict per mode, its colours by role; its actions, Open, and Full-screen preview, a secondary
 * link to the theme in the Theme section. The headline of a banner is text, so the name that
 * opens the theme is its first action.
 */
function AllThemes({
  t,
  rows,
  report,
  sets,
  choices,
  onOpen,
}: {
  t: T;
  rows: ThemeRow[];
  report: ReturnType<typeof useStudio>['report']['value'];
  sets: ThemeSets;
  choices: ThemeChoices;
  onOpen: (row: ThemeRow) => void;
}) {
  return (
    <div class="grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(min(100%,calc(var(--spacing)*7200)),1fr))] gap-between-containers">
      {/* in the order of the list: the ready themes, the base first, then the product's */}
      {LIST_GROUPS.flatMap((group) => rows.filter((row) => group.kinds.includes(row.kind))).map(
        (row) => {
          const accents = accentsOf(row.family, choices);
          return (
            <StartBanner
              icon={START_ICONS.theme}
              headline={row.name}
              actions={
                <>
                  <mds-button
                    slot="action"
                    href={hrefOf(themeRoute(keyOf(row)))}
                    variant="primary"
                    tone="weak"
                    label={t('Open {theme}', { theme: row.name })}
                    onClick={() => onOpen(row)}
                  ></mds-button>
                  {!row.nameProblem && (
                    <mds-button
                      slot="action"
                      href={hrefOf({ section: 'theme', theme: row.name })}
                      variant="dark"
                      tone="text"
                      icon="mi/baseline/open-in-full"
                      label={t('Full-screen preview')}
                    ></mds-button>
                  )}
                </>
              }
            >
              <mds-text typography="detail" tag="p">
                {t('{tint}, accent {accent}; {modes}', {
                  tint: row.family,
                  accent: accents.accent?.replace('variant-', '') ?? '',
                  modes: modesWords(t, row.modes),
                })}
              </mds-text>
              <ThemeVerdict theme={report.themes.find((one) => one.family === row.family)} />
              <ThemeColours colours={themeColours(sets, row.family, accents, modeOf(row))} />
            </StartBanner>
          );
        },
      )}
    </div>
  );
}

/**
 * The fields of the theme at the centre, in two sections with a title (decided on 2026-11-30):
 * The theme, its name (a theme of the product), its tint and its modes; Accents, the accent and
 * the AI accent with their samples. Each family named with a link to Colours, where it is adjusted.
 */
function ThemeFields({
  t,
  config,
  sets,
  rows,
  theme,
  onRenamed,
}: {
  t: T;
  config: MagmaConfig;
  sets: ThemeSets;
  rows: ThemeRow[];
  theme: ThemeRow;
  onRenamed: (name: string) => void;
}) {
  const studio = useStudio();
  const choices = studio.themeChoices.value;
  const tints = tintChoices(config, rows, theme.family);
  const accents = accentChoices(sets);
  const familyOf = (variant: string) =>
    config.colors.find((one) => one.name === `variant.${variant.replace('variant-', '')}`);

  return (
    <>
      <section
        class="grid max-w-form content-start gap-between-fields"
        aria-labelledby="themes-fields-theme"
        data-fields="theme"
      >
        <mds-text id="themes-fields-theme" typography="section" tag="h2">
          {t('The theme')}
        </mds-text>
        {theme.kind === 'product' && (
          <Field
            label={t('Name')}
            message={theme.nameProblem ?? undefined}
            variant={theme.nameProblem ? 'error' : undefined}
          >
            <TextInput
              value={theme.name}
              commit="leave"
              variant={theme.nameProblem ? 'error' : undefined}
              onValue={(value) => {
                const name = value.trim();
                setThemeName(studio, theme.family, name);
                onRenamed(name);
              }}
            />
          </Field>
        )}

        <div class="grid gap-label-control">
          {theme.kind === 'product' ? (
            <Field label={t('Tint')}>
              <Select
                size="md"
                value={theme.fullName}
                onValue={(name) => moveTheme(studio, theme.family, name)}
                options={tints.map((name) => ({ value: name, label: name }))}
              />
            </Field>
          ) : (
            <mds-text typography="label" tag="p">
              {t('Tint')}
            </mds-text>
          )}
          <FamilyLine
            t={t}
            config={config}
            name={theme.fullName}
            note={
              theme.kind === 'base'
                ? t('The tint of the base theme is the neutral family of Magma.')
                : theme.kind === 'ready'
                  ? t(
                      'The tint of a ready theme comes with its file: to make a theme of your own from it, create it from New theme.',
                    )
                  : undefined
            }
          />
        </div>

        <Field label={t('Modes')}>
          <Select
            size="md"
            value={theme.modes.join(' ')}
            onValue={(value) =>
              setThemeModes(studio, theme.family, value.split(' ') as ColorMode[])
            }
            options={MODE_CHOICES.map((choice) => ({ ...choice, label: t(choice.label) }))}
          />
        </Field>
      </section>
      <section
        class="grid max-w-form content-start gap-between-fields"
        aria-labelledby="themes-fields-accents"
        data-fields="accents"
      >
        <mds-text id="themes-fields-accents" typography="section" tag="h2">
          {t('Accents')}
        </mds-text>
        {ACCENT_ROLES.map((role) => {
          const variant = accentOfTheme(theme.family, role, choices);
          const family = familyOf(variant);
          return (
            <div class="grid gap-label-control">
              <Field label={t(ACCENT_LABEL[role] ?? role)}>
                <Select
                  size="md"
                  value={variant}
                  onValue={(next) => setThemeAccent(studio, theme.family, role, next)}
                  options={accents.map((one) => ({
                    value: one,
                    label:
                      one === semantic.accents[role]
                        ? t('{variant} (base)', { variant: one.replace('variant-', '') })
                        : one.replace('variant-', ''),
                  }))}
                />
              </Field>
              <div class="flex flex-wrap items-center gap-inline">
                {(['light', 'dark'] as const).map((mode) => (
                  <AccentSample
                    t={t}
                    role={role}
                    mode={mode}
                    sample={accentSample(sets, theme.family, variant, mode)}
                  />
                ))}
              </div>
              {family && <FamilyLine t={t} config={config} name={family.name} />}
            </div>
          );
        })}
      </section>
    </>
  );
}

/** A family the theme takes a colour from: its swatch, its name, the link to it in Colours. */
function FamilyLine({
  t,
  config,
  name,
  note,
}: {
  t: T;
  config: MagmaConfig;
  name: string;
  note?: string;
}) {
  const studio = useStudio();
  const family = config.colors.find((one) => one.name === name);
  return (
    <mds-text typography="caption" tag="p" class="text-fg-muted">
      <span
        class="themes-family-swatch"
        style={{ '--themes-swatch': family ? resolveBaseColor(config, family) : undefined }}
        aria-hidden="true"
      ></span>{' '}
      {rich(t, '{family}, in {colours}', {
        family: <code>{name}</code>,
        colours: (
          <mds-link
            href={hrefOf(stageOf('colours').route)}
            onClick={() => selectFamily(studio, name)}
          >
            {t(stageOf('colours').label)}
          </mds-link>
        ),
      })}
      {note && <> {note}</>}
    </mds-text>
  );
}

/**
 * An accent applied on the theme in a mode: its solid fill with its ink and their APCA Lc, its soft
 * wash with its ink. The colours are the data of the sample (themes.css paints the frame).
 */
function AccentSample({
  t,
  role,
  mode,
  sample,
}: {
  t: T;
  role: string;
  mode: 'light' | 'dark';
  sample: ReturnType<typeof accentSample>;
}) {
  return (
    <span class="themes-sample" data-mode={mode}>
      <mds-text typography="caption" tag="span" class="text-fg-muted">
        {t(mode === 'light' ? 'Light' : 'Dark')}
      </mds-text>
      <span class="themes-sample-fill" style={{ background: sample.fill, color: sample.ink }}>
        {role}
      </span>
      {/* a sample of type, the same in every language */}
      <span class="themes-sample-soft" style={{ background: sample.wash, color: sample.fg }}>
        {'Aa'}
      </span>
      <mds-text typography="caption" tag="span">
        {`Lc ${sample.lc}`}
      </mds-text>
    </span>
  );
}

/**
 * The scene of the theme, the widest region of the workspace, fixed while the controls scroll
 * (decided on 2026-11-30, question 1): the page of a product in the theme, as wide as its region,
 * in the mode of its tabs (a mode the theme does not offer cannot be chosen, and says why), with
 * more contrast and at the width of a phone when asked: the conditions it is judged under (the
 * model, section 4, "Prove"). On a narrow window it is the third region, which names its theme.
 */
function SceneBeside({ t, theme, css }: { t: T; theme: ThemeRow; css: string | undefined }) {
  const [picked, setPicked] = useState<ColorMode>('light');
  const [contrast, setContrast] = useState(false);
  const [phone, setPhone] = useState(false);
  const mode: ColorMode = theme.modes.includes(picked) ? picked : theme.modes[0];
  const only = () =>
    theme.modes[0] === 'light'
      ? t('{theme} is light only', { theme: theme.name })
      : t('{theme} is dark only', { theme: theme.name });
  return (
    <div class="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-between-fields">
      <div class="grid gap-title-content">
        <mds-text typography="caption" tag="p" class="text-fg-muted @min-desktop/workspace:hidden">
          {theme.name}
        </mds-text>
        <mds-text typography="section" tag="h2">
          {t('Scene')}
        </mds-text>
        <div
          class="flex flex-wrap items-center gap-x-between-fields gap-y-inline"
          role="toolbar"
          aria-label={t('The conditions of the scene')}
        >
          <mds-tab
            aria-label={t('Mode')}
            onmdsTabChange={(event: CustomEvent<{ id: number; value?: string }>) => {
              const value = (['light', 'dark'] as const).find((one) => one === event.detail?.value);
              if (value) setPicked(value);
            }}
          >
            {(['light', 'dark'] as const).map((one) => (
              <mds-tab-item
                type="button"
                label={t(one === 'light' ? 'Light' : 'Dark')}
                value={one}
                selected={one === mode}
                disabled={!theme.modes.includes(one)}
                title={theme.modes.includes(one) ? undefined : only()}
              ></mds-tab-item>
            ))}
          </mds-tab>
          <Check checked={contrast} onChecked={setContrast} type="switch">
            {t('More contrast')}
          </Check>
          <Check checked={phone} onChecked={setPhone} type="switch">
            {t('Phone width')}
          </Check>
        </div>
      </div>
      {theme.nameProblem ? (
        <mds-text typography="detail" tag="p" class="text-fg-muted">
          {t('The scene paints the theme once its name can be used.')}
        </mds-text>
      ) : (
        <ThemeScene
          theme={theme.name}
          modes={theme.modes}
          css={css}
          scheme={mode}
          contrast={contrast}
          fluid
          phone={phone}
          title={t('The theme {theme} on a page of a product', { theme: theme.name })}
        />
      )}
    </div>
  );
}
