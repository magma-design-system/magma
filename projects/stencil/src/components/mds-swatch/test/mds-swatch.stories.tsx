import { h } from '@stencil/core';
import { expect, waitFor } from 'storybook/test';
import { StateCell, StatesGrid, stateCell } from '@fixture/states';
import { swatchShapeDictionary, swatchSizeDictionary } from '../meta/dictionary';

export default {
  title: 'UI / Tags / Swatch',
  argTypes: {
    color: {
      type: { name: 'string' },
      control: { type: 'color' },
      description: 'The colour the swatch draws, any CSS colour: a value of the product',
    },
    label: {
      type: { name: 'string' },
      control: { type: 'text' },
      description: 'The name of the colour, the first half of the accessible name',
    },
    shape: {
      type: { name: 'string' },
      control: { type: 'select' },
      description: 'The shape of the swatch: a circle, or a square with rounded corners',
      options: swatchShapeDictionary,
    },
    size: {
      type: { name: 'string' },
      control: { type: 'select' },
      description: 'The size of the swatch, from the markers',
      options: swatchSizeDictionary,
    },
    tooltip: {
      type: { name: 'boolean' },
      control: { type: 'boolean' },
      description: 'Shows the accessible name in a tooltip, to the pointer and the keyboard',
    },
  },
};

const Template = (args) => <mds-swatch {...args}></mds-swatch>;

export const Default = {
  render: Template,

  args: {
    color: '#a89586',
    label: 'fireclay',
    shape: 'circle',
    size: 'md',
  },
};

// Every state of the component, each in a cell with its name, on the surface it sits on in a
// product (SPEC.md, Tests rule 5; HOWTO.md, "The States story"): each shape at the three sizes,
// the colours as light and as dark as the surface, no colour, a value that is not one, the
// tooltip open (play)
const states: { state: string; play?: boolean; props: Record<string, unknown> }[] = [
  { state: 'circle', props: { color: '#2f6fd0', label: 'blu' } },
  { state: 'square', props: { color: '#2f6fd0', label: 'blu', shape: 'square' } },
  { state: 'white', props: { color: '#ffffff', label: 'bianco' } },
  { state: 'black', props: { color: '#000000', label: 'nero' } },
  { state: 'as light as the surface', props: { color: '#f4f1ec', label: 'porcelain' } },
  { state: 'as dark as the surface in dark', props: { color: '#1b1d22', label: 'ink' } },
  { state: 'translucent', props: { color: 'rgb(47 111 208 / 30%)', label: 'velo' } },
  { state: 'no colour', props: { label: 'fondo' } },
  { state: 'not a colour', props: { color: 'nope', label: 'fondo' } },
  {
    state: 'tooltip open',
    play: true,
    props: { color: '#a89586', label: 'fireclay', tooltip: true },
  },
];

const TemplateStates = () => (
  <StatesGrid>
    {states.map(({ state, play, props }) => (
      <StateCell key={state} state={state} play={play}>
        {/* each state at the three sizes, in a row of markers */}
        <div class="flex items-center gap-between-markers">
          {swatchSizeDictionary.map((size) => (
            <mds-swatch key={size} size={size} {...props}></mds-swatch>
          ))}
        </div>
      </StateCell>
    ))}
  </StatesGrid>
);

// the tooltip opens on the pointer entering the swatch: the event the tooltip listens to, since
// the userEvent of a play moves no pointer
const playStates = async ({ canvasElement }: { canvasElement: HTMLElement }) => {
  const swatch = stateCell(canvasElement, 'tooltip open').querySelector(
    'mds-swatch[size="lg"]',
  ) as HTMLMdsSwatchElement;
  await waitFor(() => expect(swatch).toHaveAttribute('hydrated'));
  const tooltip = swatch.shadowRoot!.querySelector('mds-tooltip') as HTMLMdsTooltipElement;
  await waitFor(() => expect(tooltip).toHaveAttribute('hydrated'));

  swatch.shadowRoot!.querySelector('.name')!.dispatchEvent(new MouseEvent('mouseenter'));

  await waitFor(() => expect(tooltip).toHaveProperty('visible', true));
};

export const States = {
  render: TemplateStates,

  play: playStates,
};

// The edge holds on every surface, whatever the colour: the swatches as light and as dark as the
// page, on each surface of the stack (#1627)
const surfaces = [
  'bg-surface-sunken',
  'bg-surface-default',
  'bg-surface-raised',
  'bg-surface-overlay',
];

const colors = [
  { color: '#ffffff', label: 'bianco' },
  { color: '#f4f1ec', label: 'porcelain' },
  { color: '#9aa3ad', label: 'kaolin' },
  { color: '#2f6fd0', label: 'blu' },
  { color: '#1b1d22', label: 'ink' },
  { color: '#000000', label: 'nero' },
];

const TemplateSurfaces = () => (
  <div class="@container grid gap-400">
    {surfaces.map((surface) => (
      <div key={surface} class={`${surface} grid gap-200 p-600 rounded-lg`}>
        <mds-text typography="hack" class="text-fg-muted">
          {surface}
        </mds-text>
        <div class="flex flex-wrap items-center gap-between-markers">
          {colors.map((props) => (
            <mds-swatch key={props.color} size="lg" {...props}></mds-swatch>
          ))}
          {colors.map((props) => (
            <mds-swatch
              key={`${props.color}-square`}
              size="lg"
              shape="square"
              {...props}
            ></mds-swatch>
          ))}
        </div>
      </div>
    ))}
  </div>
);

export const OnSurfaces = {
  render: TemplateSurfaces,
};
