import { useMemo, useState } from 'preact/hooks';
import type { MagmaConfig } from '@maggioli-design-system/design-tokens/src/lib/color.mjs';
import type { Mode } from '@maggioli-design-system/design-tokens/src/lib/contrast-gate.js';
import { chromaticOrder, groupOf, groupsInOrder } from '../../engine/colour-order.js';
import { themesUsing } from '../../engine/families.js';
import type { ColorScales } from '../../engine/generator.js';
import { paintedBy } from '../../engine/paints.js';
import type { ConfigTheme } from '../../engine/scene-css.js';
import type { ThemeChoices } from '../../engine/theme-choices.js';
import { msg, useT } from '../../shared/i18n/i18n.js';
import { hrefOf, stageOf } from '../../shared/routes/routes.js';
import { PaintsLine } from './family-paints.js';
import { stepNumber } from './ramps.js';
import { IT_COLOURS } from './i18n-it.js';

/*
  The whole palette (decided on 2026-11-30, question 3 of the layout of Colours): the first state
  of the stage, "Tutta la palette" at the top of the list; the controls and the scene give way to a
  matrix as wide as the two of them. A row per family, by group, in the order of the list
  (colour-order.ts), its name a link that opens it and under it what it paints; a column per step,
  in the mode chosen above it. A cell under the pointer stands out.

  The columns are the plain numbers of the steps: in Magma a step has no fixed role. The weights
  place the surfaces and the borders by lightness between the steps (surface.mts of design-tokens)
  and each text takes the step that meets its target family by family (text-role.mts), so no
  group of columns holds for every family; a note under the matrix says so.

  A native table of swatches, as the wireframe drew it: its cells are colours of the preset, data
  painted inline, and its rows hold a link and a line of text that mds-table-cell would pad apart.
*/

const MODES: ReadonlyArray<{ id: Mode; label: string }> = [
  { id: 'light', label: msg('Light') },
  { id: 'dark', label: msg('Dark') },
];

export function PaletteMatrix({
  config,
  scales,
  error,
  themes,
  choices,
  onOpen,
}: {
  config: MagmaConfig;
  /** The ramps of every family (the generation of the state), null when the preset has none. */
  scales: Map<string, ColorScales> | null;
  error: string | null;
  /** The themes of the preset, the base first (scene-css.ts): what each family paints. */
  themes: readonly ConfigTheme[] | undefined;
  choices: ThemeChoices;
  /** Opens a family in place of the palette. */
  onOpen: (name: string) => void;
}) {
  const t = useT(IT_COLOURS);
  const [mode, setMode] = useState<Mode>('light');
  const families = chromaticOrder(config.colors);
  const groups = groupsInOrder(families);
  // what each family paints, under its name: solved once per preset and choice of the themes
  const paints = useMemo(
    () =>
      new Map(
        families.map((family) => [
          family.name,
          themes
            ? {
                painted: paintedBy(family.name, { config, themes, choices }),
                uses: themesUsing(config, family.name, themes, choices),
              }
            : undefined,
        ]),
      ),
    [config, themes, choices],
  );
  const columns = Math.max(0, ...[...(scales?.values() ?? [])].map((one) => one[mode].length));

  return (
    <div class="grid content-start gap-between-groups">
      <mds-tab
        aria-label={t('Mode')}
        class="justify-self-start"
        onmdsTabChange={(event: CustomEvent<{ id: number; value?: string }>) => {
          const value = MODES.find((one) => one.id === event.detail?.value);
          if (value) setMode(value.id);
        }}
      >
        {MODES.map((one) => (
          <mds-tab-item
            type="button"
            label={t(one.label)}
            value={one.id}
            selected={one.id === mode}
          ></mds-tab-item>
        ))}
      </mds-tab>
      {error ? (
        <mds-banner variant="error">{error}</mds-banner>
      ) : (
        // the matrix scrolls sideways inside its own frame on a narrow window, the names held at
        // its start (WCAG 1.4.10 lets a table of two dimensions scroll)
        <div class="colours-matrix-frame" data-scrolls="matrix">
          <table class="colours-matrix" data-mode={mode}>
            <caption class="sr-only">
              {t(
                mode === 'light'
                  ? 'The ramps of the families, light'
                  : 'The ramps of the families, dark',
              )}
            </caption>
            <thead>
              <tr>
                <th scope="col" class="text-start">
                  <mds-text typography="caption" tag="span">
                    {t('Family')}
                  </mds-text>
                </th>
                {Array.from({ length: columns }, (_, index) => (
                  <th scope="col">
                    <mds-text typography="caption" tag="span">
                      {stepNumber(index)}
                    </mds-text>
                  </th>
                ))}
              </tr>
            </thead>
            {groups.map((group) => (
              <tbody>
                <tr>
                  <th scope="rowgroup" colSpan={columns + 1} class="text-start">
                    <mds-text typography="part" tag="span">
                      {group}
                    </mds-text>
                  </th>
                </tr>
                {families
                  .filter((family) => groupOf(family.name) === group)
                  .map((family) => {
                    const steps = scales?.get(family.name)?.[mode] ?? [];
                    const what = paints.get(family.name);
                    return (
                      <tr data-family={family.name}>
                        <th scope="row" class="text-start">
                          <span class="grid gap-200">
                            {/* the link goes nowhere new: Colours shows the family in place of the
                                palette, as a link of Themes or Groups opens it */}
                            <mds-link
                              href={hrefOf(stageOf('colours').route)}
                              onClick={() => onOpen(family.name)}
                            >
                              {family.name}
                            </mds-link>
                            {what && (
                              <PaintsLine
                                t={t}
                                painted={what.painted}
                                uses={what.uses}
                                typography="caption"
                              />
                            )}
                          </span>
                        </th>
                        {Array.from({ length: columns }, (_, index) => {
                          const step = steps[index];
                          const name = step
                            ? t('{family} {step}, {value}, contrast {ratio}:1', {
                                family: family.name,
                                step: stepNumber(index),
                                value: step.value,
                                ratio: step.contrast.toFixed(1),
                              })
                            : undefined;
                          return step ? (
                            <td
                              class="colours-matrix-cell"
                              style={{ background: step.value }}
                              title={name}
                              aria-label={name}
                            ></td>
                          ) : (
                            <td></td>
                          );
                        })}
                      </tr>
                    );
                  })}
              </tbody>
            ))}
          </table>
        </div>
      )}
      <mds-text typography="caption" tag="p" class="max-w-text text-fg-muted">
        {t(
          'The columns are the steps by number: a step has no fixed role. The weights place the surfaces and the borders by lightness between the steps, and each text takes the step that meets its target, family by family.',
        )}
      </mds-text>
    </div>
  );
}
