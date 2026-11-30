import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs';
import {
  applyBaseline,
  gatePairs,
  type Baseline,
  type Category,
  type ColorTree,
  type Metric,
  type Mode,
  type PairResult,
  type Severity,
  type ThemeDefLike,
} from '@maggioli-design-system/design-tokens/src/lib/contrast-gate.js';
import { semantic } from '@maggioli-design-system/design-tokens/semantic.config';
import type { ColorMode } from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';
import baselineFile from '@maggioli-design-system/design-tokens/contrast-baseline.json';
import { configThemes, scaleOfFamily, type ConfigTheme } from './scene-css.js';
import { NO_THEME_CHOICES, type ThemeChoices } from './theme-choices.js';
import { accentOfTheme } from './themes.js';
import { tokensOf } from './tokens.js';
import {
  WASH_RANGE,
  WASH_ROLES,
  modesOfRole,
  transparentOf,
  washOf,
  type ModeWash,
  type Wash,
} from './wash.js';

/*
  The APCA contrast gate of design-tokens, run in the browser on the configuration being edited
  (#698): the pairs `nx run design-tokens:contrast` measures, with its targets and its baseline,
  through its own engine (contrast-gate.ts, driven by semantic.config.ts), so the studio and the
  CI judge the same pairs the same way. What differs is which themes: the CI judges the themes
  Magma ships (`semantic.themes`), the studio the themes of the configuration it edits, as the
  Themes page defines and exports them (scene-css.ts, `configThemes`): their families, the
  accents they repoint and the colour modes they are used in.
*/

/** What the contrast gate says of a configuration, in one line: the badge of the Colors menu. */
export type GateVerdict =
  | { state: 'pass'; accepted: number }
  | { state: 'fail'; violations: number }
  | { state: 'error'; message: string };

/**
 * The verdict of a pair in one mode:
 * - `pass`: it meets its target;
 * - `fail`: an enforced pair under its target, not accepted by the baseline: it fails the build;
 * - `accepted`: an enforced pair under its target that the baseline of design-tokens accepts;
 * - `below`: a report-only pair under its target (the gate reports it, never fails on it);
 * - `info`: a decorative border under the ratio, which has no floor (WCAG 1.4.11 is for state);
 * - `off`: a mode the theme is not used in (#1274): measured, never judged, since mds-pref-theme
 *   never paints the theme in it.
 */
export type PairState = 'pass' | 'fail' | 'accepted' | 'below' | 'info' | 'off';

export interface GateCell extends PairResult {
  state: PairState;
}

/** A pair of roles, as the gate measures it, in both modes. */
export interface GatePair {
  category: Category;
  /** The roles, as the gate names them: `text-muted` on `surface-raised`. */
  fg: string;
  bg: string;
  severity: Severity;
  metric: Metric;
  cells: Record<Mode, GateCell>;
}

/** A theme of the configuration and every pair the gate measures in it. */
export interface GateTheme {
  name: string;
  family: string;
  /** The base theme, `:root`: the base layer of the gate. */
  base: boolean;
  modes: readonly ColorMode[];
  pairs: GatePair[];
  /** The pairs that fail the gate, per mode. */
  failing: Record<Mode, number>;
}

export interface GateReport {
  verdict: GateVerdict;
  themes: GateTheme[];
}

/** A pair that fails the gate, with the theme it fails in: what an export asks about. */
export interface GateFailure {
  theme: string;
  cell: GateCell;
}

const MODES: Mode[] = ['light', 'dark'];
const ACCENT_ROLES = Object.keys(semantic.accents);

/**
 * The accents a theme repoints, as the export prints them (`themesExportCss`): the roles whose
 * variant is not the one of the layer. A role the theme leaves alone follows `:root`, which the
 * base theme may repoint, so the gate measures what the page paints.
 */
const accentsOf = (family: string, choices: ThemeChoices): Record<string, string> =>
  Object.fromEntries(
    ACCENT_ROLES.map((role) => [role, accentOfTheme(family, role, choices)]).filter(
      ([role, variant]) => variant !== semantic.accents[role],
    ),
  );

const stateOf = (
  result: PairResult,
  offered: boolean,
  violations: Set<string>,
  accepted: Set<string>,
): PairState => {
  if (!offered) return 'off';
  if (result.pass) return 'pass';
  if (violations.has(result.key)) return 'fail';
  if (accepted.has(result.key)) return 'accepted';
  return result.severity === 'info' ? 'info' : 'below';
};

/** The results of one theme as pairs, the two modes of each side by side, in the gate's order. */
function pairsOf(
  results: PairResult[],
  modes: readonly ColorMode[],
  violations: Set<string>,
  accepted: Set<string>,
): GatePair[] {
  const pairs = new Map<string, GatePair>();
  for (const result of results) {
    const id = `${result.fgToken}|${result.bgToken}`;
    const cell = {
      ...result,
      state: stateOf(result, modes.includes(result.mode), violations, accepted),
    };
    const pair = pairs.get(id);
    if (pair) pair.cells[result.mode] = cell;
    else
      pairs.set(id, {
        category: result.category,
        fg: result.fgToken,
        bg: result.bgToken,
        severity: result.severity,
        metric: result.metric,
        cells: { [result.mode]: cell } as Record<Mode, GateCell>,
      });
  }
  return [...pairs.values()];
}

/** The configuration as the gate reads it: its tree, its themes, the base one, its mapping. */
interface GateInput {
  tree: ColorTree;
  themes: ConfigTheme[];
  base: ConfigTheme;
  /** The mapping of the base layer, its accents repointed as the base theme repoints them. */
  mapping: typeof semantic;
  /** Every other theme, as `gatePairs` takes it: its family, the accents it repoints, its ramp. */
  defs: Record<string, ThemeDefLike>;
}

function gateInput(config: MagmaConfig, choices: ThemeChoices): GateInput {
  const tree = (tokensOf(config) as { color: ColorTree }).color;
  const themes = configThemes(config, tree, choices);
  const base = themes.find((theme) => theme.family === semantic.tint);
  if (!base) throw new Error(`the base family, ${semantic.tint}, generates no surface`);
  const scaleOf = scaleOfFamily(config);
  const defs: Record<string, ThemeDefLike> = Object.fromEntries(
    themes
      .filter((theme) => theme !== base)
      .map((theme) => {
        const scale = scaleOf(theme.family);
        const accents = accentsOf(theme.family, choices);
        return [theme.name, { surface: theme.family, accents, ...(scale && { scale }) }];
      }),
  );
  const mapping = {
    ...semantic,
    accents: { ...semantic.accents, ...accentsOf(semantic.tint, choices) },
  };
  return { tree, themes, base, mapping, defs };
}

/** The wash a theme paints: its own, then the base theme's, then the layer's (wash.ts). */
const washOfTheme = (theme: ConfigTheme, choices: ThemeChoices): Wash =>
  washOf(choices.wash[theme.family], choices.wash[semantic.tint]);

/**
 * Every pair of some themes at one wash: `gatePairs` on the mapping of the layer with the
 * transparent roles at that wash. The base theme is the base layer, the others themes of the gate.
 */
function measureAt(
  input: GateInput,
  wash: Wash,
  names: string[],
): Array<{ name: string; results: PairResult[] }> {
  const defs = Object.fromEntries(
    names.filter((name) => name !== input.base.name).map((name) => [name, input.defs[name]]),
  );
  const measured = gatePairs(
    input.tree,
    { ...input.mapping, transparent: transparentOf(wash) },
    defs,
  );
  return [
    ...(names.includes(input.base.name) ? [{ name: input.base.name, results: measured.base }] : []),
    ...measured.themes,
  ];
}

const baselineOf = (): Baseline => ((baselineFile as { pairs?: Baseline }).pairs ?? {}) as Baseline;

/**
 * The report of the gate on a configuration and the choices of the Themes page: every pair of
 * every theme in both modes, and the verdict. The base theme is the base layer of the gate, its
 * accents repointed when the Themes page repoints them; every other theme is a theme of the gate
 * (`gatePairs`), its family, its ramp and the accents it repoints, keyed `<theme>:<pair>` as the
 * CLI keys it, so the baseline of design-tokens accepts the same offenders. Each theme is measured
 * at the wash it paints (the page Band and track, #1472): the themes of one wash in one run of
 * `gatePairs`, as the export writes them. Only the modes a theme is used in are judged.
 */
export function gateReport(
  config: MagmaConfig,
  choices: ThemeChoices = NO_THEME_CHOICES,
): GateReport {
  try {
    const input = gateInput(config, choices);
    const { themes, base } = input;
    // the themes by the wash they paint: with no wash set, one run, as before the wash
    const byWash = new Map<string, { wash: Wash; names: string[] }>();
    for (const theme of themes) {
      const wash = washOfTheme(theme, choices);
      const key = JSON.stringify(transparentOf(wash));
      const group = byWash.get(key) ?? { wash, names: [] };
      group.names.push(theme.name);
      byWash.set(key, group);
    }
    const measured = new Map(
      [...byWash.values()]
        .flatMap(({ wash, names }) => measureAt(input, wash, names))
        .map(({ name, results }) => [name, results]),
    );
    const resultsOf = (name: string): PairResult[] => measured.get(name) ?? [];

    // the baseline judges the pairs of the modes each theme is used in, the others are off
    const judged = themes.flatMap((theme) =>
      resultsOf(theme.name).filter((result) => theme.modes.includes(result.mode)),
    );
    const outcome = applyBaseline(judged, baselineOf());
    const violations = new Set(outcome.violations.map((result) => result.key));
    const accepted = new Set(outcome.baselinedFailures.map((result) => result.key));

    const report = themes.map((theme): GateTheme => {
      const pairs = pairsOf(resultsOf(theme.name), theme.modes, violations, accepted);
      const failing = Object.fromEntries(
        MODES.map((mode) => [
          mode,
          pairs.filter((pair) => pair.cells[mode]?.state === 'fail').length,
        ]),
      ) as Record<Mode, number>;
      return { ...theme, base: theme === base, pairs, failing };
    });
    return {
      verdict: outcome.violations.length
        ? { state: 'fail', violations: outcome.violations.length }
        : { state: 'pass', accepted: outcome.baselinedFailures.length },
      themes: report,
    };
  } catch (error) {
    return {
      verdict: { state: 'error', message: error instanceof Error ? error.message : String(error) },
      themes: [],
    };
  }
}

/** The verdict of the gate alone. */
export const gateVerdict = (
  config: MagmaConfig,
  choices: ThemeChoices = NO_THEME_CHOICES,
): GateVerdict => gateReport(config, choices).verdict;

/**
 * How far a range of the wash may go (#1472): the highest value the gate allows, and the pair that
 * fails first beyond it. No pair means the gate holds nothing up to the top of the range.
 */
export interface WashBound {
  max: number;
  limit?: PairResult;
}

/**
 * The bounds of the ranges of a theme, per mode it is used in: the intensity, then each role with
 * an alpha in that mode.
 */
export type WashBounds = Partial<Record<Mode, Record<string, WashBound>>>;

/**
 * The bounds of the wash of a theme (#1472, "After this part"): for each range of the page Band and
 * track, the highest value at which the gate still allows the text on the band, the others held
 * where they are. Each mode has its own values (vittorio, 2026-11-20), so a range of light is
 * bounded by the pairs of light, a range of dark by the pairs of dark. The gate itself answers:
 * `gatePairs` at the candidate wash, the pairs of the text on the band in that mode, more contrast
 * included, against the baseline. The band and the track themselves have no floor (they carry no
 * information of their own), so a role no text lies on, the track, is bounded only by the top of
 * the range.
 *
 * The text darkens on a darker band in light and fades on a lighter one in dark, so each pair only
 * gets worse as a value rises: the bound is found by halving, to the step of the range. The ranges
 * start at 0, no ink: the gate sets no floor to a band.
 */
export function washBounds(
  config: MagmaConfig,
  choices: ThemeChoices,
  themeName: string,
): WashBounds | null {
  let input: GateInput;
  try {
    input = gateInput(config, choices);
  } catch {
    return null;
  }
  const theme = input.themes.find((one) => one.name === themeName) ?? input.base;
  const wash = washOfTheme(theme, choices);
  const baseline = baselineOf();
  const { max: top, step } = WASH_RANGE;
  const boundsOf = (mode: Mode): Record<string, WashBound> => {
    /** The first pair of the text on the band the gate fails in this mode at a wash, if any. */
    const fails = (candidate: Wash): PairResult | undefined => {
      const [{ results }] = measureAt(input, candidate, [theme.name]);
      const judged = results.filter(
        (result) => result.category === 'text-on-band' && result.mode === mode,
      );
      return applyBaseline(judged, baseline).violations[0];
    };
    const bound = (at: (value: number) => Wash): WashBound => {
      if (!fails(at(top))) return { max: top };
      const fromZero = fails(at(0));
      if (fromZero) return { max: 0, limit: fromZero };
      let [low, high] = [0, top];
      while (high - low > step / 2) {
        const middle = (low + high) / 2;
        if (fails(at(middle))) high = middle;
        else low = middle;
      }
      // the last step of the range under the bound: the halving stops within half a step of it,
      // so the step after the one under `low` may still pass
      const value = (count: number) => Number((count * step).toFixed(2));
      let count = Math.floor(low / step + 1e-9);
      let limit = fails(at(value(count + 1)));
      while (!limit && value(count + 1) < top) limit = fails(at(value(++count + 1)));
      return { max: value(count), limit };
    };
    /** The wash with one value of this mode changed. */
    const withMode = (change: Partial<ModeWash>): Wash => ({
      ...wash,
      [mode]: { ...wash[mode], ...change },
    });
    const roles = WASH_ROLES.filter((role) => modesOfRole(role, [mode]).length > 0);
    return {
      intensity: bound((intensity) => withMode({ intensity })),
      ...Object.fromEntries(
        roles.map((role) => [
          role,
          bound((multiplier) => withMode({ roles: { ...wash[mode].roles, [role]: multiplier } })),
        ]),
      ),
    };
  };
  return Object.fromEntries(theme.modes.map((mode) => [mode, boundsOf(mode)]));
}

/**
 * The pairs that fail the gate, one entry per pair and mode over the themes it fails in: what a page
 * that tunes the balances lists beside its controls (gate-summary.tsx, #1418). A retune moves the
 * same pair in every theme that paints it, so one line per theme would repeat it (15 lines for 5
 * pairs on the surfaces of 2026-11-13). Light before dark, then in the order of the report.
 */
export interface GateFailureGroup {
  fg: string;
  bg: string;
  mode: Mode;
  metric: Metric;
  /** The themes the pair fails in, in the order of the report. */
  themes: string[];
  /** The lowest contrast the pair reaches over those themes. */
  worst: number;
  target: number;
}

export const gateFailureGroups = (report: GateReport): GateFailureGroup[] => {
  const groups = new Map<string, GateFailureGroup>();
  for (const { theme, cell } of gateFailures(report)) {
    const key = `${cell.fgToken}|${cell.bgToken}|${cell.mode}`;
    const group = groups.get(key);
    if (group) {
      if (!group.themes.includes(theme)) group.themes.push(theme);
      group.worst = Math.min(group.worst, cell.achieved);
    } else {
      groups.set(key, {
        fg: cell.fgToken,
        bg: cell.bgToken,
        mode: cell.mode,
        metric: cell.metric,
        themes: [theme],
        worst: cell.achieved,
        target: cell.target,
      });
    }
  }
  return MODES.flatMap((mode) => [...groups.values()].filter((group) => group.mode === mode));
};

/** Every pair that fails the gate, theme by theme, light before dark. */
export const gateFailures = (report: GateReport): GateFailure[] =>
  report.themes.flatMap((theme) =>
    MODES.flatMap((mode) =>
      theme.pairs
        .filter((pair) => pair.cells[mode]?.state === 'fail')
        .map((pair) => ({ theme: theme.name, cell: pair.cells[mode] })),
    ),
  );
