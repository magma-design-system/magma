import {
  WASH_INTENSITY,
  alphaProperty,
  semantic,
} from '@maggioli-design-system/design-tokens/semantic.config';
import { darkScheme } from '@maggioli-design-system/design-tokens/src/formats/dark-scheme';
import {
  COLOR_MODES,
  type ColorMode,
} from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';

/*
  The wash of a theme (#1472, "After this part"): how much ink the transparent roles take, the
  band, the selected option on it and the track, tuned in the studio per theme and per mode. Each
  role is the ink at its alpha times one intensity (`semantic.transparent` of design-tokens, the
  calibrated values); a theme sets, in each mode, the intensity and a multiplier of the calibrated
  alpha of each role: 1 is the value of the layer, 0 takes the role away, 2 doubles it.

  Each mode has its own values, as the levels of Semantic surface have (vittorio, 2026-11-20): a
  change made for light never moves dark, whose consequences the person could not see. A value is
  relative, so 1 means the calibrated value in each mode, which differ (the band is 4.51% in light,
  3.33% in dark).

  What the theme leaves alone follows the base theme, then the layer: the base theme writes on
  `:root`, which every theme reads, as an accent it repoints reaches the themes that leave it alone.
  The export writes the alphas the multipliers give (`--magma-band-alpha: 5.41%`) and the
  intensity, per mode, and the gate of the studio measures the same rounded values (gate.ts): the
  CSS a theme exports is the one the gate judged.
*/

/** What a theme sets of its wash in one mode: the intensity, and a multiplier per role. */
export interface ModeWashChoice {
  intensity?: number;
  roles?: Record<string, number>;
}

/** What a theme sets of its wash, mode by mode. */
export type WashChoice = Partial<Record<ColorMode, ModeWashChoice>>;

/** The wash a theme paints in one mode, every value set. */
export interface ModeWash {
  intensity: number;
  roles: Record<string, number>;
}

/** The wash a theme paints: its own, else the base theme's, else the layer's, in each mode. */
export type Wash = Record<ColorMode, ModeWash>;

/** The transparent roles of the layer, in its order: band, band-selected, track. */
export const WASH_ROLES: readonly string[] = Object.keys(semantic.transparent.roles);

/**
 * The ranges of the wash: from no ink to twice the calibrated value, by hundredths. Twice is the
 * reach of the intensity range of the page before the bounds (#1472); the gate lowers the top of a
 * range where the text on the role would fall under its floor (`washBounds`, gate.ts).
 */
export const WASH_RANGE = { min: 0, max: 2, step: 0.01 } as const;

/** A number as the CSS writes it: two decimals at most, no trailing zeros. */
const decimals = (value: number): string => String(Number(value.toFixed(2)));

/** The wash of a theme, from its own choice and the one of the base theme. */
export function washOf(own: WashChoice | undefined, base?: WashChoice): Wash {
  const modeOf = (mode: ColorMode): ModeWash => ({
    intensity: own?.[mode]?.intensity ?? base?.[mode]?.intensity ?? semantic.transparent.intensity,
    roles: Object.fromEntries(
      WASH_ROLES.map((role) => [
        role,
        own?.[mode]?.roles?.[role] ?? base?.[mode]?.roles?.[role] ?? 1,
      ]),
    ),
  });
  return { light: modeOf('light'), dark: modeOf('dark') };
}

/**
 * The alpha of a role in a mode at a multiplier, in percent, rounded as the export writes it; none
 * where the role has no alpha in that mode (the selected option is the white chip in light).
 */
export function alphaAt(role: string, mode: ColorMode, multiplier: number): number | undefined {
  const calibrated = semantic.transparent.roles[role]?.alpha[mode];
  return calibrated === undefined ? undefined : Number((calibrated * multiplier).toFixed(2));
}

/** The modes a role has an alpha in, of the ones given: where its multiplier changes something. */
export const modesOfRole = (role: string, modes: readonly ColorMode[]): ColorMode[] =>
  modes.filter((mode) => semantic.transparent.roles[role]?.alpha[mode] !== undefined);

/**
 * The transparent roles of the layer at a wash: what the contrast gate measures (gate.ts). The gate
 * takes one intensity for both modes, so the intensity of each mode is folded into the alphas of
 * that mode, at the intensity 1: the browser multiplies the rounded alpha by the intensity, and so
 * does the gate. (A contrast level that sets an intensity of its own, `contrast.more.intensity`,
 * none today, would replace it in the gate only: fold it there too when one is set.)
 */
export function transparentOf(wash: Wash): typeof semantic.transparent {
  const { transparent } = semantic;
  return {
    ...transparent,
    intensity: 1,
    roles: Object.fromEntries(
      Object.entries(transparent.roles).map(([role, def]) => [
        role,
        {
          ...def,
          alpha: Object.fromEntries(
            COLOR_MODES.filter((mode) => def.alpha[mode] !== undefined).map((mode) => [
              mode,
              alphaAt(role, mode, wash[mode].roles[role] ?? 1)! * wash[mode].intensity,
            ]),
          ),
        },
      ]),
    ),
  };
}

/** The values a choice sets, by name: `intensity` and the roles, each in any mode. */
const setNames = (choice: WashChoice | undefined): string[] => [
  ...(COLOR_MODES.some((mode) => choice?.[mode]?.intensity !== undefined) ? ['intensity'] : []),
  ...WASH_ROLES.filter((role) =>
    COLOR_MODES.some((mode) => choice?.[mode]?.roles?.[role] !== undefined),
  ),
];

/** Whether a choice sets anything. */
export const setsWash = (choice: WashChoice | undefined): choice is WashChoice =>
  setNames(choice).length > 0;

/** The line of the export that says what a theme sets, mode by mode, against the calibrated values. */
function washComment(name: string, choice: WashChoice): string {
  const modes = COLOR_MODES.flatMap((mode) => {
    const own = choice[mode];
    const parts = [
      ...(own?.intensity === undefined ? [] : [`intensity x${decimals(own.intensity)}`]),
      ...WASH_ROLES.filter((role) => own?.roles?.[role] !== undefined).map(
        (role) => `${role} x${decimals(own!.roles![role])}`,
      ),
    ];
    return parts.length ? [`${mode} ${parts.join(', ')}`] : [];
  });
  return `/* the wash of ${name} (#1472), against the calibrated values: ${modes.join('; ')} */`;
}

/**
 * The CSS of what a theme sets of its wash: the intensity and the alpha of each role it sets, the
 * values of light in the block of the theme, the values of dark on the selectors the dark palette
 * flips on (`darkScheme`), in the modes the theme is used in. `scope` is the attribute of a named
 * theme (`[data-theme-name='editorial']`), empty for the base theme, which writes on `:root`.
 *
 * A value the theme sets in one mode is written in each of its modes, the other from the base
 * theme or the layer (`base`): the frames of the studio and a product may load the CSS outside the
 * layers of Magma, and an unlayered value of light would win over the layered value of dark
 * whatever its selector.
 */
export function washCss(
  name: string,
  scope: string,
  choice: WashChoice | undefined,
  modes: readonly ColorMode[],
  base?: WashChoice,
): string {
  if (!setsWash(choice)) return '';
  const names = setNames(choice);
  const wash = washOf(choice, base);
  const declare = (mode: ColorMode) =>
    names.flatMap((one) => {
      if (one === 'intensity') return [`--${WASH_INTENSITY}: ${decimals(wash[mode].intensity)};`];
      const alpha = alphaAt(one, mode, wash[mode].roles[one]);
      return alpha === undefined ? [] : [`--${alphaProperty(one)}: ${decimals(alpha)}%;`];
    });
  const light = modes.includes('light') ? declare('light') : [];
  const dark = modes.includes('dark') ? declare('dark') : [];
  const at = (selector: string) => selector.replace(/^:root/, `:root${scope}`);
  const lines = (decls: string[], indent: string) =>
    decls.map((decl) => `${indent}${decl}`).join('\n');
  const blocks = [washComment(name, choice)];
  if (light.length) blocks.push(`:root${scope} {\n${lines(light, '  ')}\n}`);
  if (dark.length)
    blocks.push(
      `${darkScheme.forced.map(at).join(',\n')} {\n${lines(dark, '  ')}\n}`,
      `@media ${darkScheme.media} {\n  ${darkScheme.system.map(at).join(',\n  ')} {\n${lines(dark, '    ')}\n  }\n}`,
    );
  return blocks.join('\n\n');
}
