import chroma from 'chroma-js';
import { useState } from 'preact/hooks';
import type { Mode } from '@maggioli-design-system/design-tokens/src/lib/contrast-gate.js';
import type { GateCell, GateReport, PairState } from '../../engine/gate.js';
import type { ColorScales, Step } from '../../engine/generator.js';
import { pairsOfStep } from '../../engine/touched.js';
import { Field, Select } from '../../shared/magma/magma.js';
import { msg, plural, useT, type T } from '../../shared/i18n/i18n.js';
import { STATE_WORD } from '../../shared/ui/touched-pairs.js';
import { IT_COLOURS } from './i18n-it.js';

/*
  The ramps of the family in the column of its controls (decided on 2026-11-30, the layout of
  Colours, questions 1 and 4): the light ramp as a row of steps, the dark one as a row on black,
  each step its number and its contrast on the background of its mode, right under the head of the
  family. A click on a step opens, anchored to it, the pairs of the contrast check that take it
  (pairsOfStep of engine/touched.ts) and a component painted with it, chosen from a select: the
  pairs left the head of the family for their step, the head keeps their count and verdict.

  The steps are buttons of their own colour, data like the swatches, not mds-button: a button of
  Magma takes the colours of a variant, a step is a colour of the preset. They read 01 first, the
  step of most contrast, as the tokens number them (`--tone-neutral-01`).
*/

const MODES: readonly Mode[] = ['light', 'dark'];

/** The name of a mode, inside a sentence and as the caption of its ramp. */
const MODE_WORD: Record<Mode, string> = { light: msg('light'), dark: msg('dark') };
const MODE_TITLE: Record<Mode, string> = { light: msg('Light'), dark: msg('Dark') };

/** The number of a step as the tokens write it: `01`..`10`. */
export const stepNumber = (index: number): string => String(index + 1).padStart(2, '0');

/** The id of the button of a step: the anchor of its panel (one family is shown at a time). */
const stepId = (mode: Mode, index: number) => `colours-step-${mode}-${stepNumber(index)}`;

/**
 * The contrast under a step: one decimal under 10, none from 10, where a tenth changes nothing a
 * person reads and the row of ten steps keeps every figure whole down to 320px of window.
 */
export const shortRatio = (ratio: number): string =>
  ratio >= 10 ? ratio.toFixed(0) : ratio.toFixed(1);

/** The ink a step is labelled in, black or white, whichever stands out more on it: data. */
export function inkOn(hex: string): string {
  try {
    return chroma.contrast(hex, 'white') >= chroma.contrast(hex, 'black') ? 'white' : 'black';
  } catch {
    return 'black';
  }
}

/** A component a step paints, in the select of its panel. */
type Sample = 'button' | 'badge' | 'chip' | 'banner' | 'text';
const SAMPLES: ReadonlyArray<{ id: Sample; label: string }> = [
  { id: 'button', label: msg('Button') },
  { id: 'badge', label: msg('Badge') },
  { id: 'chip', label: msg('Chip') },
  { id: 'banner', label: msg('Banner') },
  { id: 'text', label: msg('Text') },
];

/** The badge of the state of a pair, as the full review paints a verdict. */
const STATE_VARIANT: Record<PairState, 'success' | 'error' | 'warning' | 'info' | 'dark'> = {
  pass: 'success',
  fail: 'error',
  accepted: 'info',
  below: 'warning',
  info: 'dark',
  off: 'dark',
};

/** A measure as the gate states it: APCA Lc, or the WCAG 2 ratio of a border. */
const measure = (cell: GateCell): string =>
  cell.metric === 'apca' ? `Lc ${cell.achieved}` : `${cell.achieved}:1`;

/** The step whose panel is open. */
interface OpenStep {
  mode: Mode;
  index: number;
}

/**
 * The two ramps of the family and the panel of the step opened. `cells` are the cells of the check
 * the family touches (touched.ts), undefined while they are measured.
 */
export function Ramps({
  scales,
  error,
  report,
  cells,
}: {
  scales: ColorScales | null;
  error: string | null;
  report: GateReport;
  cells: ReadonlySet<string> | undefined;
}) {
  const t = useT(IT_COLOURS);
  const [open, setOpen] = useState<OpenStep | null>(null);
  const [sample, setSample] = useState<Sample>('button');
  if (error) return <mds-banner variant="error">{error}</mds-banner>;
  if (!scales) return null;
  const step: Step | undefined = open ? scales[open.mode][open.index] : undefined;
  const openId = open ? stepId(open.mode, open.index) : undefined;
  return (
    <section class="grid gap-between-fields" aria-labelledby="colours-ramps-title">
      <mds-text id="colours-ramps-title" typography="section" tag="h2">
        {t('Ramps')}
      </mds-text>
      {MODES.map((mode) => (
        <div class="grid gap-title-content">
          <mds-text typography="caption" tag="p" class="text-fg-muted">
            {t(MODE_TITLE[mode])}
          </mds-text>
          {/* the ramp on the background it is solved against, white or black (generator.ts) */}
          <div
            class={mode === 'light' ? 'colours-ramp light' : 'colours-ramp dark'}
            role="group"
            aria-label={t('The {mode} ramp', { mode: t(MODE_WORD[mode]) })}
          >
            {scales[mode].map((one, index) => (
              <button
                type="button"
                id={stepId(mode, index)}
                class="colours-step"
                data-step={stepNumber(index)}
                aria-current={openId === stepId(mode, index) ? 'true' : undefined}
                aria-label={t('Step {step}, {value}, contrast {ratio}:1', {
                  step: stepNumber(index),
                  value: one.value,
                  ratio: one.contrast.toFixed(1),
                })}
                style={{ background: one.value, color: inkOn(one.value) }}
                onClick={() =>
                  setOpen((was) =>
                    was?.mode === mode && was.index === index ? null : { mode, index },
                  )
                }
              >
                <span>{stepNumber(index)}</span>
                <span class="colours-step-contrast">{shortRatio(one.contrast)}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      <mds-text typography="caption" tag="p" class="text-fg-muted">
        {t(
          'Under each step its contrast on white in light, on black in dark; a click opens the pairs that take it.',
        )}
      </mds-text>
      {open && step && openId && (
        // keyed by the step: a panel mounted on its step finds its caller and opens at once
        // (mds-dropdown reads a visible it is given at its load); `none` leaves the click on the
        // step to the page, which opens and closes it, while a click outside and Escape still close
        // it from the dropdown
        <mds-dropdown
          key={openId}
          target={`#${openId}`}
          visible
          interaction="none"
          placement="bottom-start"
          strategy="fixed"
          onmdsDropdownHide={() =>
            setOpen((was) => (was && stepId(was.mode, was.index) === openId ? null : was))
          }
        >
          <StepPanel
            t={t}
            mode={open.mode}
            index={open.index}
            step={step}
            report={report}
            cells={cells}
            sample={sample}
            onSample={setSample}
          />
        </mds-dropdown>
      )}
    </section>
  );
}

/** The panel of a step: what it is, the pairs that take it, a component painted with it. */
function StepPanel({
  t,
  mode,
  index,
  step,
  report,
  cells,
  sample,
  onSample,
}: {
  t: T;
  mode: Mode;
  index: number;
  step: Step;
  report: GateReport;
  cells: ReadonlySet<string> | undefined;
  sample: Sample;
  onSample: (sample: Sample) => void;
}) {
  const pairs = cells ? pairsOfStep(report, cells, mode, step.value) : undefined;
  return (
    <div
      class="colours-step-panel grid gap-between-fields"
      data-step-panel={`${mode}-${stepNumber(index)}`}
    >
      <div class="grid gap-label-control">
        <mds-text typography="label" tag="p">
          {t('Step {step} of the {mode} ramp', {
            step: stepNumber(index),
            mode: t(MODE_WORD[mode]),
          })}
        </mds-text>
        <mds-text typography="caption" tag="p" class="text-fg-muted">
          {t(mode === 'light' ? '{value}, {ratio}:1 on white' : '{value}, {ratio}:1 on black', {
            value: step.value,
            ratio: step.contrast.toFixed(1),
          })}
        </mds-text>
      </div>
      {!pairs ? (
        <mds-text typography="caption" tag="p" class="text-fg-muted" role="status">
          {t('Measuring the pairs it touches...')}
        </mds-text>
      ) : (
        <div class="grid gap-inline">
          <mds-text typography="detail" tag="p" data-step-pairs={pairs.length}>
            {pairs.length
              ? plural(
                  t,
                  pairs.length,
                  '{count} pair of the contrast check takes this step',
                  '{count} pairs of the contrast check take this step',
                )
              : t('No pair of the contrast check takes this step.')}
          </mds-text>
          {pairs.length > 0 && (
            <ul class="m-0 grid list-none gap-inline p-0">
              {pairs.map((pair) => (
                <li class="flex flex-wrap items-center gap-x-inline">
                  <span
                    class="colours-pair-sample"
                    style={{ background: pair.cell.bgHex, color: pair.cell.fgHex }}
                    aria-hidden="true"
                  >
                    {'Aa'}
                  </span>
                  <mds-text typography="detail" tag="span">
                    {t('{fg} on {bg}', { fg: pair.fg, bg: pair.bg })}
                  </mds-text>
                  <mds-text typography="caption" tag="span" class="text-fg-muted">
                    {pair.theme}
                  </mds-text>
                  <code>{measure(pair.cell)}</code>
                  <mds-badge
                    variant={STATE_VARIANT[pair.cell.state]}
                    tone="weak"
                    label={t(STATE_WORD[pair.cell.state])}
                  ></mds-badge>
                </li>
              ))}
            </ul>
          )}
          <mds-text typography="caption" tag="p" class="text-fg-muted">
            {t(
              'The surfaces and the borders sit between the steps: a pair made of them alone takes no step, the head of the family counts it.',
            )}
          </mds-text>
        </div>
      )}
      <Field label={t('Component')}>
        <Select
          value={sample}
          options={SAMPLES.map((one) => ({ value: one.id, label: t(one.label) }))}
          onValue={(next) => {
            const found = SAMPLES.find((one) => one.id === next);
            if (found) onSample(found.id);
          }}
        />
      </Field>
      <div
        class={mode === 'light' ? 'preview-card light' : 'preview-card dark'}
        data-sample={sample}
      >
        <Painted t={t} sample={sample} hex={step.value} />
      </div>
    </div>
  );
}

/** A component painted with a step, through the custom properties it makes public. */
function Painted({ t, sample, hex }: { t: T; sample: Sample; hex: string }) {
  const ink = inkOn(hex);
  if (sample === 'badge')
    return (
      <mds-badge
        label={t('Badge')}
        style={{ '--mds-badge-background': hex, '--mds-badge-color': ink }}
      ></mds-badge>
    );
  if (sample === 'chip')
    return (
      <mds-chip
        label={t('Chip')}
        style={{ '--mds-chip-background': hex, '--mds-chip-color': ink }}
      ></mds-chip>
    );
  if (sample === 'banner')
    return (
      <mds-banner
        headline={t('Banner')}
        style={{ '--mds-banner-background': hex, '--mds-banner-color': ink }}
      >
        {t('A message painted with this step.')}
      </mds-banner>
    );
  if (sample === 'text')
    return (
      <mds-text typography="detail" tag="p" style={{ color: hex }}>
        {t('A line of text painted with this step.')}
      </mds-text>
    );
  return (
    <mds-button
      type="button"
      label={t('Button')}
      style={{ '--mds-button-background': hex, '--mds-button-color': ink }}
    ></mds-button>
  );
}
