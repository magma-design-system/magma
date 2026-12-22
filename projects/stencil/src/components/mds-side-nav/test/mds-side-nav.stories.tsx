import { h } from '@stencil/core';
import { StateCell, StatesGrid } from '@fixture/states';
import { sideNavMemoryDictionary } from '../meta/dictionary';
import { Fragment } from 'react';

export default {
  title: 'UI / Navigation / Side Nav',
  argTypes: {
    collapsible: {
      type: { name: 'boolean' },
      description: 'Whether the column can narrow to its icons, from a button at its head',
    },
    label: {
      type: { name: 'string' },
      description: 'The name of the navigation; "Sections" in the language of the page without it',
    },
    memory: {
      type: { name: 'string' },
      description: 'Where the choice of the narrow column is remembered',
      options: sideNavMemoryDictionary,
      control: { type: 'select' },
    },
    narrow: {
      type: { name: 'boolean' },
      description: 'Whether the column is narrowed to its icons, with collapsible',
    },
    opened: {
      type: { name: 'boolean' },
      description: 'Whether the drawer is open, under the width of a tablet',
    },
  },
};

// the sections of a back-office application, as the case of app-shell draws them (#1718)
const Sections = ({ pages = false }: { pages?: boolean }) => (
  <Fragment>
    <mds-text slot="head" typography="h6" tag="p">
      Servizi demografici
    </mds-text>
    <mds-side-nav-item
      slot="platform"
      href="#space"
      icon="mi/baseline/arrow-back"
      label="Torna a Maggioli Space"
    />
    <mds-side-nav-group label="Sportello">
      <mds-side-nav-item
        href="#pratiche"
        icon="mi/outline/assignment"
        icon-current="mi/baseline/assignment"
        label="Pratiche"
        count="12"
        count-label="da lavorare"
      />
      <mds-side-nav-item
        href="#scadenze"
        icon="mi/outline/event"
        icon-current="mi/baseline/event"
        label="Scadenze"
        count="3"
        count-label="in arrivo"
      />
      <mds-side-nav-item
        href="#certificati"
        icon="mi/outline/verified-user"
        icon-current="mi/baseline/verified-user"
        label="Certificati"
        current={pages ? undefined : true}
      />
    </mds-side-nav-group>
    <mds-side-nav-group label="Registri">
      <mds-side-nav-item
        icon="mi/outline/badge"
        icon-current="mi/baseline/badge"
        label="Anagrafe"
        current={pages ? 'section' : undefined}
      >
        <mds-side-nav-item href="#residenti" label="Residenti" />
        <mds-side-nav-item href="#famiglie" label="Famiglie" />
        <mds-side-nav-item
          href="#cambi"
          label="Cambi di residenza"
          current={pages ? true : undefined}
        />
      </mds-side-nav-item>
      <mds-side-nav-item
        href="#stato-civile"
        icon="mi/outline/family-restroom"
        icon-current="mi/baseline/family-restroom"
        label="Stato civile"
      />
      <mds-side-nav-item
        href="#elettorale"
        icon="mi/outline/how-to-vote"
        icon-current="mi/baseline/how-to-vote"
        label="Elettorale"
      />
    </mds-side-nav-group>
    <mds-side-nav-group slot="foot">
      <mds-side-nav-item
        href="#impostazioni"
        icon="mi/outline/settings"
        icon-current="mi/baseline/settings"
        label="Impostazioni"
      />
      <mds-side-nav-item
        href="#assistenza"
        icon="mi/outline/help-outline"
        icon-current="mi/baseline/help-outline"
        label="Assistenza"
      />
    </mds-side-nav-group>
    ,
  </Fragment>
);

// the frame of app-shell: the column at the start edge, as tall as the window, the page beside it
const Template = (args) => (
  <div class="grid h-[40rem] grid-cols-[auto_minmax(0,1fr)] overflow-hidden rounded-lg ring ring-border-muted">
    <mds-side-nav {...args}>
      <Sections />
    </mds-side-nav>
    <div class="grid content-start gap-400 p-600">
      <mds-text typography="h3" tag="h1">
        Certificati
      </mds-text>
    </div>
  </div>
);

export const Default = {
  render: Template,
  args: {
    collapsible: true,
    memory: 'none',
  },
};

// Every state of the column, each in a cell with its name, on the surface it sits on in a
// product (SPEC.md, Tests rule 5; HOWTO.md, "The States story"); each column is named after its
// state, as the landmarks of one page must be. The drawer is the column under the width of a
// tablet: its tests (mds-side-nav.e2e.ts) and the previews of app-shell at the width of a phone
// show it
const states: { state: string; props?: Record<string, unknown>; pages?: boolean }[] = [
  { state: 'At rest' },
  { state: 'Collapsible', props: { collapsible: true } },
  { state: 'Pages beneath a section, one current', pages: true },
  { state: 'Narrow', props: { collapsible: true, narrow: true } },
  {
    state: 'Narrow, pages beneath a section',
    props: { collapsible: true, narrow: true },
    pages: true,
  },
];

const TemplateStates = () => (
  <StatesGrid>
    {states.map(({ state, props, pages }) => (
      <StateCell key={state} state={state}>
        <div class="grid h-[36rem] justify-start">
          <mds-side-nav label={`Sections, ${state.toLowerCase()}`} memory="none" {...props}>
            <Sections pages={pages} />
          </mds-side-nav>
        </div>
      </StateCell>
    ))}
  </StatesGrid>
);

export const States = {
  render: TemplateStates,
};
