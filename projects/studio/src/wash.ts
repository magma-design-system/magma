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
  band, the selected option on it and the track, tuned in the studio per theme. Each role is the
  ink at its alpha times one intensity (`semantic.transparent` of design-tokens, the calibrated
  values); a theme sets the intensity and, per role, a multiplier of the calibrated alpha: 1 is the
  value of the layer, 0 takes the role away, 2 doubles it. Relative, so a value means the same in
  every mode and every theme, as `--magma-wash-intensity` does.

  What the theme leaves alone follows the base theme, then the layer: the base theme writes on
  `:root`, which every theme reads, as an accent it repoints reaches the themes that leave it
  alone. The export writes the alphas the multipliers give (`--magma-band-alpha: 5.41%`), per mode,
  and the gate of the studio measures the same rounded values (gate.ts): the CSS a theme exports is
  the one the gate judged.
*/

/** What a theme sets of its wash: the intensity, and a multiplier of the alpha per role. */
export interface WashChoice {
  intensity?: number;
  roles?: Record<string, number>;
}

/** The wash a theme paints, every value set: its own, else the base theme's, else the layer's. */
export interface Wash {
  intensity: number;
  roles: Record<string, number>;
}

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
  return {
    intensity: own?.intensity ?? base?.intensity ?? semantic.transparent.intensity,
    roles: Object.fromEntries(
      WASH_ROLES.map((role) => [role, own?.roles?.[role] ?? base?.roles?.[role] ?? 1]),
    ),
  };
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

/** The transparent roles of the layer at a wash: what the contrast gate measures (gate.ts). */
export function transparentOf(wash: Wash): typeof semantic.transparent {
  const { transparent } = semantic;
  return {
    ...transparent,
    intensity: wash.intensity,
    roles: Object.fromEntries(
      Object.entries(transparent.roles).map(([role, def]) => [
        role,
        {
          ...def,
          alpha: Object.fromEntries(
            COLOR_MODES.filter((mode) => def.alpha[mode] !== undefined).map((mode) => [
              mode,
              alphaAt(role, mode, wash.roles[role] ?? 1)!,
            ]),
          ),
        },
      ]),
    ),
  };
}

/** Whether a choice sets anything. */
export const setsWash = (choice: WashChoice | undefined): choice is WashChoice =>
  !!choice && (choice.intensity !== undefined || Object.keys(choice.roles ?? {}).length > 0);

/** The line of the export that says what a theme sets, against the calibrated values. */
function washComment(name: string, choice: WashChoice): string {
  const parts = [
    ...(choice.intensity === undefined ? [] : [`intensity x${decimals(choice.intensity)}`]),
    ...WASH_ROLES.filter((role) => choice.roles?.[role] !== undefined).map(
      (role) => `${role} x${decimals(choice.roles![role])}`,
    ),
  ];
  return `/* the wash of ${name} (#1472), against the calibrated alphas: ${parts.join(', ')} */`;
}

/**
 * The CSS of what a theme sets of its wash: the intensity, then the alpha of each role it sets, the
 * light ones with the intensity, the dark ones on the selectors the dark palette flips on
 * (`darkScheme`), in the modes the theme is used in. `scope` is the attribute of a named theme
 * (`[data-theme-name='editorial']`), empty for the base theme, which writes on `:root`.
 *
 * Every alpha the theme sets is written in each of its modes, light and dark: the frames of the
 * studio and a product may load the CSS outside the layers of Magma, and an unlayered value of light
 * would win over the layered value of dark whatever its selector.
 */
export function washCss(
  name: string,
  scope: string,
  choice: WashChoice | undefined,
  modes: readonly ColorMode[],
): string {
  if (!setsWash(choice)) return '';
  const declare = (mode: ColorMode) =>
    WASH_ROLES.flatMap((role) => {
      const multiplier = choice.roles?.[role];
      const alpha = multiplier === undefined ? undefined : alphaAt(role, mode, multiplier);
      return alpha === undefined ? [] : [`--${alphaProperty(role)}: ${decimals(alpha)}%;`];
    });
  const main = [
    ...(choice.intensity === undefined
      ? []
      : [`--${WASH_INTENSITY}: ${decimals(choice.intensity)};`]),
    ...(modes.includes('light') ? declare('light') : []),
  ];
  const dark = modes.includes('dark') ? declare('dark') : [];
  const at = (selector: string) => selector.replace(/^:root/, `:root${scope}`);
  const lines = (decls: string[], indent: string) =>
    decls.map((decl) => `${indent}${decl}`).join('\n');
  const blocks = [washComment(name, choice)];
  if (main.length) blocks.push(`:root${scope} {\n${lines(main, '  ')}\n}`);
  if (dark.length)
    blocks.push(
      `${darkScheme.forced.map(at).join(',\n')} {\n${lines(dark, '  ')}\n}`,
      `@media ${darkScheme.media} {\n  ${darkScheme.system.map(at).join(',\n  ')} {\n${lines(dark, '    ')}\n  }\n}`,
    );
  return blocks.join('\n\n');
}
