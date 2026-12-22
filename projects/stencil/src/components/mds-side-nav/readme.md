# mds-side-nav



<!-- Auto Generated Below -->


## Overview

The sections of an application in a column beside the page, at the start edge of the window:
groups of links, the one of the page marked as current, that narrows to its icons when the
product lets it and becomes a drawer under the width of a tablet, closed when a link is chosen.

## Usage

### 1. Description

The `<mds-side-nav>` web component is the column of the sections of an application, at the start edge of the window beside the page, as the `app-shell` pattern places it with many sections (`side-column`): groups of links ([`<mds-side-nav-group>`](../../mds-side-nav-group) holding [`<mds-side-nav-item>`](../../mds-side-nav-item)) in a `<nav>` landmark, the name of the application at its head. It replaces a column written by hand (an `<aside>` with a `<nav>` and lists of `mds-button`) and the drawer a product would add for the phone.

#### Semantic Behavior

- **A navigation landmark**: the sections, the platform link and the foot render in one `<nav>` named by `label`, or "Sections" in the language of the page.
- **A column in the grid of the page**: from the width of a tablet (768 px) the host is a grid item as wide as the role `--magma-width-side-column` (240 px) and as tall as its row; the sections scroll inside it, the head and the foot stay.
- **A drawer under the width of a tablet**: under 768 px the column moves into an `mds-modal` at the start of the window and the host takes no room in the page (`display: contents`); `opened` opens it, and Esc, the backdrop or a link chosen closes it, setting `opened` back and emitting `mdsSideNavClose`. A window grown past 768 px closes it too. The drawer is always wide.
- **A link chosen closes the drawer**: with the pointer or the keyboard, the link of the page on screen included; the button that opens the pages beneath a section keeps it open.
- **The narrow column**: with `collapsible`, a button at the head narrows the column to its icons, as wide as the bar of the page is tall (68 px), and widens it again; narrow, the name of each link moves into its tooltip, a count becomes a dot, the labels of the groups are read and not shown, a line parts the groups and the pages beneath a section open in a menu beside its icon.
- **The choice remembered**: with `memory="local"`, the default, the browser keeps whether the column is narrow and restores it on the next visit, over `narrow`; one choice for every column of the origin.
- **Set down to its parts**: the column tells its groups and links whether it is narrow and draws the line between the groups; their `narrow` and `separated` are internal.

#### Properties & Visual Configurations

- **`collapsible`**: for an application open all day beside a wide page, where the person wants the room back; every link then needs an icon, since the narrow column shows nothing else.
- **`narrow`**: the state the column starts in; with `memory="local"` the choice of the person wins over it.
- **`memory`**: who keeps the choice of the narrow column.
  - `local`: the browser, from page to page and visit to visit, on one device.
  - `none`: the product, for instance in the preferences of the person across devices: it sets `narrow` and listens to `mdsSideNavNarrowChange`.
- **`opened`**: set by the button of the bar of the page under the width of a tablet; the column sets it back when the drawer closes.
- **The slots**: `head` holds the name of the application (`mds-text typography="h6" tag="p"`), `platform` the link out to the platform of the application, the default slot the groups of the sections, `foot` a group without a label for the sections used seldom.


### 2. Examples

Correct and idiomatic ways to use the `<mds-side-nav>` component, ordered from most common to most specialized. The examples assume a working knowledge of the shared component rules in [`docs/agents/conventions.md`](../../../../../../docs/agents/conventions.md); the frame of the page, the bar and the main follow the `app-shell` pattern.

#### The Column Beside the Page

The canonical form, in the frame of the page: the column first, then the page with the bar over the main, each scrolling on its own. The grid column of the side nav is `auto`, so it follows the width of the column, narrow included. Under the width of a tablet the column is a drawer: the button before the name of the application in the bar opens it with `opened`.

```html
<div class="grid h-dvh overflow-hidden tablet:grid-cols-[auto_minmax(0,1fr)]">
  <mds-side-nav id="sezioni">
    <mds-text slot="head" typography="h6" tag="p">Servizi demografici</mds-text>
    <mds-side-nav-group label="Sportello">
      <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche"></mds-side-nav-item>
      <mds-side-nav-item href="/certificati" icon="mi/outline/verified-user" icon-current="mi/baseline/verified-user" label="Certificati" current></mds-side-nav-item>
    </mds-side-nav-group>
    <mds-side-nav-group label="Registri">
      <mds-side-nav-item href="/anagrafe" icon="mi/outline/badge" icon-current="mi/baseline/badge" label="Anagrafe"></mds-side-nav-item>
      <mds-side-nav-item href="/stato-civile" icon="mi/outline/family-restroom" icon-current="mi/baseline/family-restroom" label="Stato civile"></mds-side-nav-item>
    </mds-side-nav-group>
  </mds-side-nav>
  <div class="grid min-h-0 grid-rows-[auto_minmax(0,1fr)]">
    <mds-header menu="none" nav="all">
      <mds-header-bar>
        <div class="flex items-center gap-inline">
          <mds-button id="apri-sezioni" type="button" icon="mi/baseline/menu" variant="dark" tone="text" class="tablet:hidden" aria-label="Apri le sezioni"></mds-button>
          <mds-text typography="h6" tag="p" class="tablet:hidden">Servizi demografici</mds-text>
        </div>
        <mds-button slot="nav" icon="mi/baseline/account-circle" variant="dark" tone="text" aria-label="Account di Mario Rossi"></mds-button>
      </mds-header-bar>
    </mds-header>
    <main class="min-h-0 overflow-y-auto px-(--magma-width-page-gutter) pt-inset pb-between-sections">
      <mds-text typography="page" tag="h1">Certificati</mds-text>
    </main>
  </div>
</div>

<script>
  document.getElementById('apri-sezioni').addEventListener('click', () => {
    document.getElementById('sezioni').opened = true;
  });
</script>
```

#### Counts, the Platform Link and the Foot

A count where items wait for the person, the link out to the platform under the head, and the sections used seldom in the foot, which stays while the groups scroll.

```html
<mds-side-nav>
  <mds-text slot="head" typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-side-nav-item slot="platform" href="https://space.example.it" icon="mi/baseline/arrow-back" label="Torna a Maggioli Space"></mds-side-nav-item>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche" count="12" count-label="da lavorare"></mds-side-nav-item>
    <mds-side-nav-item href="/scadenze" icon="mi/outline/event" icon-current="mi/baseline/event" label="Scadenze" count="3" count-label="in arrivo"></mds-side-nav-item>
  </mds-side-nav-group>
  <mds-side-nav-group slot="foot">
    <mds-side-nav-item href="/impostazioni" icon="mi/outline/settings" icon-current="mi/baseline/settings" label="Impostazioni"></mds-side-nav-item>
    <mds-side-nav-item href="/assistenza" icon="mi/outline/help-outline" icon-current="mi/baseline/help-outline" label="Assistenza"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>
```

#### A Collapsible Column

For an application open all day: the button at the head narrows the column to its icons, and the browser remembers the choice. Every link has its icon.

```html
<mds-side-nav collapsible>
  <mds-text slot="head" typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche"></mds-side-nav-item>
    <mds-side-nav-item href="/certificati" icon="mi/outline/verified-user" icon-current="mi/baseline/verified-user" label="Certificati" current></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>
```

#### The Choice Kept by the Product

With `memory="none"` the browser keeps nothing: the product restores the choice from the preferences of the person with `narrow`, and saves it on `mdsSideNavNarrowChange`.

```html
<mds-side-nav id="sezioni" collapsible memory="none">
  <mds-text slot="head" typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>

<script>
  const column = document.getElementById('sezioni');
  column.narrow = preferences.sideNavNarrow;
  column.addEventListener('mdsSideNavNarrowChange', (event) => {
    preferences.save({ sideNavNarrow: event.detail.narrow });
  });
</script>
```

#### Pages Beneath a Section

A section with a few pages holds them as `mds-side-nav-item` children: its row opens them beneath it, and in the narrow column in a menu beside its icon. It opens by itself when it holds the page on screen.

```html
<mds-side-nav collapsible>
  <mds-text slot="head" typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-side-nav-group label="Registri">
    <mds-side-nav-item icon="mi/outline/badge" icon-current="mi/baseline/badge" label="Anagrafe" current="section">
      <mds-side-nav-item href="/anagrafe/residenti" label="Residenti"></mds-side-nav-item>
      <mds-side-nav-item href="/anagrafe/certificati" label="Certificati" current></mds-side-nav-item>
    </mds-side-nav-item>
    <mds-side-nav-item href="/elettorale" icon="mi/outline/how-to-vote" icon-current="mi/baseline/how-to-vote" label="Elettorale"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>
```

#### Closing the Drawer from the Product

The column closes its drawer by itself when a link is chosen; a product that changes page without a link (a route opened by a script) sets `opened` back. The drawer is a native dialog: closed, it gives the focus back to the button that opened it.

```html
<mds-side-nav id="sezioni">
  <mds-text slot="head" typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>

<script>
  const column = document.getElementById('sezioni');
  router.afterEach(() => { column.opened = false; });
</script>
```


### 3. Mistakes

Common incorrect uses of `<mds-side-nav>`. Each entry pairs the wrong form with the right one and a one-line reason. System-wide rules (boolean-as-string, shadow piercing, Tailwind color utilities, raw native event listening) live in [`docs/agents/mistakes.md`](../../../../../../docs/agents/mistakes.md) - they apply here too but are not repeated.

#### Do Not Write a Second Copy of the Sections for the Phone

The column becomes the drawer itself under the width of a tablet: a copy of the sections in an `mds-modal` doubles every link in the page and drifts from the column at the first change.

```html
<!-- INCORRECT -->
<mds-side-nav class="hidden tablet:grid">...</mds-side-nav>
<mds-modal id="cassetto" position="left">
  <nav aria-label="Sezioni">...</nav>
</mds-modal>

<!-- CORRECT -->
<mds-side-nav id="sezioni">...</mds-side-nav>
<script>
  document.getElementById('apri-sezioni').addEventListener('click', () => {
    document.getElementById('sezioni').opened = true;
  });
</script>
```

#### Do Not Fix the Width of the Grid Column

The column sets its own width, from the role of the side column, and narrows to its icons: a grid column fixed at that width leaves an empty band beside the narrow column.

```html
<!-- INCORRECT -->
<div class="grid h-dvh tablet:grid-cols-[var(--magma-width-side-column)_minmax(0,1fr)]">
  <mds-side-nav collapsible>...</mds-side-nav>
  <div>...</div>
</div>

<!-- CORRECT -->
<div class="grid h-dvh tablet:grid-cols-[auto_minmax(0,1fr)]">
  <mds-side-nav collapsible>...</mds-side-nav>
  <div>...</div>
</div>
```

#### Do Not Put Links Straight in the Column

The links of the sections live in groups, which give them their list and their label; outside a group a link is no item of a list, and the narrow column cannot part it from the others. Only the link out to the platform stands alone, in its slot.

```html
<!-- INCORRECT -->
<mds-side-nav>
  <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
  <mds-side-nav-item href="/certificati" icon="mi/outline/verified-user" label="Certificati"></mds-side-nav-item>
</mds-side-nav>

<!-- CORRECT -->
<mds-side-nav>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
    <mds-side-nav-item href="/certificati" icon="mi/outline/verified-user" label="Certificati"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>
```

#### Do Not Set `narrow` Without `collapsible`

Only a collapsible column narrows: without `collapsible` the column stays wide, has no button to widen it, and `narrow` does nothing.

```html
<!-- INCORRECT -->
<mds-side-nav narrow>...</mds-side-nav>

<!-- CORRECT -->
<mds-side-nav collapsible narrow>...</mds-side-nav>
```

#### Do Not Keep the Choice Twice

A product that keeps the narrow column in the preferences of the person sets `memory="none"`: with the default `local` the browser restores its own copy over `narrow`, and the two disagree on another device.

```html
<!-- INCORRECT -->
<mds-side-nav collapsible narrow>...</mds-side-nav>
<script>
  column.addEventListener('mdsSideNavNarrowChange', (event) => preferences.save({ sideNavNarrow: event.detail.narrow }));
</script>

<!-- CORRECT -->
<mds-side-nav collapsible memory="none" narrow>...</mds-side-nav>
<script>
  column.addEventListener('mdsSideNavNarrowChange', (event) => preferences.save({ sideNavNarrow: event.detail.narrow }));
</script>
```

#### Do Not Put Actions in the Foot

The foot holds links to the sections used seldom; signing out, the mode or a theme are actions of the person and stay in their menu in the bar.

```html
<!-- INCORRECT -->
<mds-side-nav-group slot="foot">
  <mds-side-nav-item href="/impostazioni" icon="mi/outline/settings" label="Impostazioni"></mds-side-nav-item>
  <mds-side-nav-item href="/esci" icon="mi/outline/logout" label="Esci"></mds-side-nav-item>
</mds-side-nav-group>

<!-- CORRECT -->
<mds-side-nav-group slot="foot">
  <mds-side-nav-item href="/impostazioni" icon="mi/outline/settings" label="Impostazioni"></mds-side-nav-item>
  <mds-side-nav-item href="/assistenza" icon="mi/outline/help-outline" label="Assistenza"></mds-side-nav-item>
</mds-side-nav-group>
```



## Properties

| Property      | Attribute     | Description                                                                                                                                                                                                                                                                      | Type                             | Default     |
| ------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | ----------- |
| `collapsible` | `collapsible` | Whether the column can narrow to its icons: a button at its head narrows it and widens it again. The drawer is always wide                                                                                                                                                       | `boolean \| undefined`           | `false`     |
| `label`       | `label`       | The name of the navigation, read by the assistive technology; without it, "Sections" in the language of the page                                                                                                                                                                 | `string \| undefined`            | `undefined` |
| `memory`      | `memory`      | Where the choice of the narrow column is remembered: `local`, in the storage of the browser, restored over `narrow` on the next visit; `none`, nowhere: the product keeps it, sets `narrow` and listens to `mdsSideNavNarrowChange`                                              | `"local" \| "none" \| undefined` | `'local'`   |
| `narrow`      | `narrow`      | Whether the column is narrowed to its icons, the name of each link in its tooltip; only with `collapsible`. The button at the head sets it, and with `memory="local"` the choice of the person is restored on the next visit                                                     | `boolean \| undefined`           | `false`     |
| `opened`      | `opened`      | Whether the drawer is open, under the width of a tablet: the button of the bar of the page sets it, and the column sets it back when the drawer closes (Esc, the backdrop, a link chosen). From the width of a tablet the column stands beside the page and the drawer is closed | `boolean \| undefined`           | `false`     |


## Events

| Event                    | Description                                                                                                                       | Type                                             |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `mdsSideNavClose`        | Emitted when the drawer closes: Esc, the backdrop, a link chosen, `opened` set back, or the window grown to the width of a tablet | `CustomEvent<void>`                              |
| `mdsSideNavNarrowChange` | Emitted when the person narrows or widens the column with the button at its head                                                  | `CustomEvent<MdsSideNavNarrowChangeEventDetail>` |
| `mdsSideNavOpen`         | Emitted when the drawer opens                                                                                                     | `CustomEvent<void>`                              |


## Slots

| Slot         | Description                                                                                                           |
| ------------ | --------------------------------------------------------------------------------------------------------------------- |
|              | The groups of the sections, each an `mds-side-nav-group`; they scroll when they do not fit                            |
| `"foot"`     | The links that stay at the foot of the column while the sections scroll, an `mds-side-nav-group` without a label      |
| `"head"`     | The name of the application, as tall as the bar of the page beside it; hidden while the column is narrow              |
| `"platform"` | The link that leads out of the application to its platform, an `mds-side-nav-item`, under the head; a line follows it |


## Shadow Parts

| Part         | Description                                                                      |
| ------------ | -------------------------------------------------------------------------------- |
| `"column"`   | The column: the head, the sections and the foot                                  |
| `"head"`     | The row of the name of the application and of the button that narrows the column |
| `"sections"` | The navigation: the platform link, the groups and the foot                       |


## CSS Custom Properties

| Name                                        | Description                                                                           |
| ------------------------------------------- | ------------------------------------------------------------------------------------- |
| `--mds-side-nav-border-color`               | The colour of the line between the column and the page, and of the line over the foot |
| `--mds-side-nav-transition-duration`        | The duration of the narrowing and the widening of the column                          |
| `--mds-side-nav-transition-timing-function` | The easing of the narrowing and the widening of the column                            |


## Dependencies

### Depends on

- [mds-button](../mds-button)
- [mds-tooltip](../mds-tooltip)
- [mds-separator](../mds-separator)
- [mds-modal](../mds-modal)

### Graph
```mermaid
graph TD;
  mds-side-nav --> mds-button
  mds-side-nav --> mds-tooltip
  mds-side-nav --> mds-separator
  mds-side-nav --> mds-modal
  mds-button --> mds-icon
  mds-button --> mds-spinner
  mds-button --> mds-text
  mds-tooltip --> mds-text
  mds-modal --> mds-button
  style mds-side-nav fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

Built with love @ [Gruppo Maggioli](https://www.maggioli.com) from [R&D Department](https://www.maggioli.com/it-it/chi-siamo/ricerca-sviluppo)
