import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs';
import { createColorTokens } from '@maggioli-design-system/design-tokens/src/lib/color.mjs';

/*
  The tokens a configuration generates, kept for the last configuration asked: the contrast gate
  (gate.ts), the CSS of the frames (scene-css.ts) and the bounds of the wash (gate.ts) read the
  same tree, and a choice of the Themes page or of the page Band and track changes no palette, so
  a range moved there generates nothing again (the engine takes about 60 ms a run, and the range
  emits at every step of a drag). The tree is shared: its readers never write into it.
*/

type Tokens = ReturnType<typeof createColorTokens>['tokens'];

let last: { key: string; tokens: Tokens } | undefined;

/** The tokens of a configuration; the same object while the configuration is the same. */
export function tokensOf(config: MagmaConfig): Tokens {
  const key = JSON.stringify(config);
  // the engine writes into the configuration it reads: it gets a copy of its own
  if (last?.key !== key) last = { key, tokens: createColorTokens(JSON.parse(key)).tokens };
  return last.tokens;
}
