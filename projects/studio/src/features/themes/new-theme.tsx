import { useMemo, useState } from 'preact/hooks';
import { READY_THEMES } from '../../engine/opening.js';
import { themeSetsOf } from '../../engine/theme-list.js';
import type { T } from '../../shared/i18n/i18n.js';
import { BrandColourBanner, ReadyThemeBanner } from '../../shared/ui/starts.js';
import { addThemeFromColour, addThemeFromReady } from '../../state/themes.js';
import { bundled, useStudio } from '../../state/studio.js';

/*
  New theme, a dialog of the stage Themes (decided on 2026-11-30, question 2 of the home: the
  opening, where it led until then, went into the introduction): the two starts of a theme, a ready
  theme with its colours by role or a brand colour, the banners of the home, each adding a theme of
  the product to the work that is open, which keeps its changes; the stage stays on screen and
  opens the new theme. The starts of the introduction open a whole work instead. No dismissal by a click
  outside nor by Esc (interaction strict), as the dialog of a new colour: the X of the window and
  Cancel close it.
*/

export function NewThemeDialog({
  t,
  onAdded,
  onClose,
}: {
  t: T;
  /** A theme was added: its name, which the stage opens. */
  onAdded: (theme: string) => void;
  onClose: () => void;
}) {
  const studio = useStudio();
  const [brand, setBrand] = useState('#0a7c86');
  // the colours of the ready themes, as the preset Magma ships them makes them
  const sets = useMemo(() => themeSetsOf(bundled()).sets, []);
  const added = (theme: string | undefined) => {
    if (theme) onAdded(theme);
    onClose();
  };
  const title = t('New theme');
  return (
    <mds-modal opened interaction="strict" aria-label={title} onmdsModalClose={onClose}>
      <mds-banner
        slot="window"
        variant="light"
        tone="box"
        dismissible
        headline={title}
        onmdsBannerClose={onClose}
      >
        <div class="grid gap-between-fields" data-new-theme>
          <mds-text typography="detail" tag="p" class="max-w-text">
            {t(
              'A theme of the product, from a ready theme or a brand colour: it joins the work that is open, with its changes.',
            )}
          </mds-text>
          {READY_THEMES.map((theme) => (
            <ReadyThemeBanner
              theme={theme}
              sets={sets}
              action={t('Start from {theme}', { theme: theme.name })}
              onStart={() => added(addThemeFromReady(studio, theme))}
            />
          ))}
          <BrandColourBanner
            value={brand}
            onValue={setBrand}
            onStart={() => added(addThemeFromColour(studio, brand))}
          />
        </div>
        <mds-button
          slot="action"
          type="button"
          variant="dark"
          tone="outline"
          label={t('Cancel')}
          onClick={onClose}
        ></mds-button>
      </mds-banner>
    </mds-modal>
  );
}
