import type { ComponentChild } from 'preact';
import type { themesUsing } from '../../engine/families.js';
import { paintsAny, type Painted } from '../../engine/paints.js';
import { msg, plural, rich, type T } from '../../shared/i18n/i18n.js';
import { hrefOf, themeRoute } from '../../shared/routes/routes.js';

/*
  What a family paints and the themes that use it, in a line (#1403): under the name of the family
  in its head, and under its name in a row of the whole palette (decided on 2026-11-30).
*/

/** How a theme uses a family: its tint, or the accent role it points at it. */
const USE_TEXT: Record<string, string> = {
  tint: msg('Tint of the theme {theme}'),
  accent: msg('Accent of the theme {theme}'),
  ai: msg('AI accent of the theme {theme}'),
};

/** What the family paints and the themes that use it, each named with a link to Themes. */
export function PaintsLine({
  t,
  painted,
  uses,
  typography = 'detail',
}: {
  t: T;
  painted: Painted | undefined;
  uses: ReturnType<typeof themesUsing>;
  /** `caption` under a row of the whole palette. */
  typography?: 'detail' | 'caption';
}) {
  if (!painted) return null;
  const variants = [
    ...new Set(
      painted.variants
        .filter((one) => one.kind === 'Status' || one.kind === 'Label')
        .map((one) => one.variant),
    ),
  ];
  const parts: ComponentChild[][] = uses.map((use) =>
    rich(t, USE_TEXT[use.as] ?? USE_TEXT.accent, {
      // each theme named opens the stage Themes on it (#1404)
      theme: <mds-link href={hrefOf(themeRoute(use.theme))}>{use.theme}</mds-link>,
    }),
  );
  if (variants.length)
    parts.push([
      plural(
        t,
        variants.length,
        'It paints the variant {variants}',
        'It paints the variants {variants}',
        { variants: variants.join(', ') },
      ),
    ]);
  return (
    <mds-text typography={typography} tag="p" class="max-w-text text-fg-muted" data-paints>
      {paintsAny(painted) || parts.length
        ? parts.flatMap((part, index) => (index ? ['; ', ...part] : part)).concat('.')
        : t('It paints nothing of Magma: a case outside Magma, which goes out as tokens alone.')}
    </mds-text>
  );
}
