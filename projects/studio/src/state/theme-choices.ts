import type { ColorMode } from '@maggioli-design-system/design-tokens/src/lib/theme-manifest.mjs';
import { NO_THEME_CHOICES, type ThemeChoices } from '../engine/theme-choices.js';
import type { KeptIn } from './draft.js';
import type { StudioState } from './studio.js';

/*
  The theme choices of the work (#1400): a signal of the state (studio.ts), kept in the storage of
  the studio beside the draft, so a reload keeps them, until the configuration keeps the themes
  itself (#694). The choices themselves, and what no choice means, are the model of
  engine/theme-choices.ts; the actions of the stage Themes change them, one family at a time, and
  so does the wash of a theme, set on the page Band and track beside Weights (#1472). The actions
  that change the preset with them (a theme deleted, moved to another tint) are in
  state/themes.ts.
*/

export const THEME_CHOICES_KEY = 'magma-studio:theme-choices';

/** The choices kept in the storage, else none. */
export function readThemeChoices(storage: KeptIn): ThemeChoices {
  try {
    const stored = JSON.parse(storage?.getItem(THEME_CHOICES_KEY) ?? 'null');
    return stored && typeof stored === 'object'
      ? { ...NO_THEME_CHOICES, ...stored }
      : NO_THEME_CHOICES;
  } catch {
    return NO_THEME_CHOICES;
  }
}

export function writeThemeChoices(choices: ThemeChoices, storage: KeptIn): void {
  try {
    storage?.setItem(THEME_CHOICES_KEY, JSON.stringify(choices));
  } catch {
    /* storage blocked: the choices last until the page is left */
  }
}

/** The name a person gives the theme of a family. */
export function setThemeName(state: StudioState, family: string, name: string): void {
  const prev = state.themeChoices.peek();
  state.themeChoices.value = { ...prev, names: { ...prev.names, [family]: name } };
}

/** The variant an accent role of the theme of a family points at. */
export function setThemeAccent(
  state: StudioState,
  family: string,
  role: string,
  variant: string,
): void {
  const prev = state.themeChoices.peek();
  state.themeChoices.value = {
    ...prev,
    accents: { ...prev.accents, [family]: { ...prev.accents[family], [role]: variant } },
  };
}

/** The colour modes the theme of a family is used in. */
export function setThemeModes(
  state: StudioState,
  family: string,
  modes: readonly ColorMode[],
): void {
  const prev = state.themeChoices.peek();
  state.themeChoices.value = { ...prev, modes: { ...prev.modes, [family]: modes } };
}

/**
 * Sets what the theme of a family takes of its wash in one mode (#1472, engine/wash.ts): the
 * intensity, or the multiplier of a role; with nothing to set, it forgets every value the theme
 * sets, so it follows the base theme again.
 */
export function updateWash(
  state: StudioState,
  family: string,
  set?:
    { mode: ColorMode; intensity: number } | { mode: ColorMode; role: string; multiplier: number },
): void {
  const prev = state.themeChoices.peek();
  const { [family]: own, ...others } = prev.wash;
  if (!set) {
    state.themeChoices.value = { ...prev, wash: others };
    return;
  }
  const mode = own?.[set.mode];
  const next =
    'intensity' in set
      ? { ...mode, intensity: set.intensity }
      : { ...mode, roles: { ...mode?.roles, [set.role]: set.multiplier } };
  state.themeChoices.value = {
    ...prev,
    wash: { ...others, [family]: { ...own, [set.mode]: next } },
  };
}

/** Forgets every choice: every theme as Magma ships it, or as its family. */
export function resetThemeChoices(state: StudioState): void {
  state.themeChoices.value = NO_THEME_CHOICES;
}
