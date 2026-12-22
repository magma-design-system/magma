# mds-side-nav-item



<!-- Auto Generated Below -->


## Overview

A link of `mds-side-nav`, with its icon, marked as current when it leads to the page on screen;
one that holds other `mds-side-nav-item` is a section with pages beneath, a button that opens
them under it, or in a menu beside its icon while the column is narrow.

## Usage

### 1. Description

The `<mds-side-nav-item>` web component is a link of [`<mds-side-nav>`](../../mds-side-nav), in a group of the sections ([`<mds-side-nav-group>`](../../mds-side-nav-group)), in its foot or as the link out to the platform: its icon before its name, marked when it leads to the page on screen. One that holds other items is a section with pages beneath, which it opens. It replaces an `mds-list-item` with an `mds-button`, a badge and an arrow drawn over it by hand.

#### Semantic Behavior

- **A link of a list**: the item is a `listitem`, and its row an `mds-button` with `href`, a link announced as such.
- **The page on screen**: `current` (or `current="page"`) marks the link in the accent, its icon filled when `iconCurrent` is set; `current="section"` marks the section that holds the page on screen in the tone of the other rows; both carry `aria-current` through the button.
- **A count in the name**: `count` shows a neutral badge at the end of the row and adds the number to the name of the link ("Pratiche, 12 da lavorare" with `countLabel`); the badge itself is hidden from the assistive technology.
- **Pages beneath a section**: an item that holds other items is a button, not a link: it opens and closes its pages beneath it (`aria-expanded`), an arrow at its end, and emits `mdsSideNavItemExpand` and `mdsSideNavItemCollapse` with `{ element }`. It opens by itself when one of its pages is current, and notices pages added later.
- **The narrow column**: while the column is narrow the row shows its icon alone, its name (count included) in a tooltip that labels it, the count as a dot on the icon, and the pages beneath in a menu beside the icon (`role="group"`), headed by the name of the section.
- **Set by the column**: `narrow` is internal, set by the column through its group.

#### Properties & Visual Configurations

- **`href`**: where the link leads; a section with pages beneath follows none, it only opens them.
- **`icon`** / **`iconCurrent`**: the icon outline at rest (`mi/outline/...`), filled when current (`mi/baseline/...`); every row of a collapsible column needs one, a page beneath a section has none.
- **`current`**: the state of the row in the navigation.
  - `true` / `page`: the link leads to the page on screen.
  - `section`: the section holds the page on screen, one of its pages or a record of its list.
- **`count`** / **`countLabel`**: how many items of the section wait for the person, as the badge shows it (`12`, `99+`), and what the number counts, read after it; never a total.
- **`expanded`**: whether the pages beneath are open; set it only to open a section the person did not open.


### 2. Examples

Correct and idiomatic ways to use the `<mds-side-nav-item>` component, ordered from most common to most specialized. The examples assume a working knowledge of the shared component rules in [`docs/agents/conventions.md`](../../../../../../docs/agents/conventions.md); the column around them is [`<mds-side-nav>`](../../mds-side-nav).

#### A Link and the Current One

The canonical form: a link with its icon outline, filled when it leads to the page on screen.

```html
<mds-side-nav-group label="Sportello">
  <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche"></mds-side-nav-item>
  <mds-side-nav-item href="/certificati" icon="mi/outline/verified-user" icon-current="mi/baseline/verified-user" label="Certificati" current></mds-side-nav-item>
</mds-side-nav-group>
```

#### A Count of What Waits

A badge at the end of the row where items wait for the person; the number and what it counts join the name of the link.

```html
<mds-side-nav-group label="Sportello">
  <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche" count="12" count-label="da lavorare"></mds-side-nav-item>
  <mds-side-nav-item href="/scadenze" icon="mi/outline/event" icon-current="mi/baseline/event" label="Scadenze" count="3" count-label="in arrivo"></mds-side-nav-item>
</mds-side-nav-group>
```

#### Pages Beneath a Section

A section with a few pages: the item holds them, with no `href` of its own, and opens them beneath it. On a page inside it the section is `current="section"` and opens by itself.

```html
<mds-side-nav-group label="Registri">
  <mds-side-nav-item icon="mi/outline/badge" icon-current="mi/baseline/badge" label="Anagrafe" current="section">
    <mds-side-nav-item href="/anagrafe/residenti" label="Residenti"></mds-side-nav-item>
    <mds-side-nav-item href="/anagrafe/famiglie" label="Famiglie"></mds-side-nav-item>
    <mds-side-nav-item href="/anagrafe/certificati" label="Certificati" current></mds-side-nav-item>
  </mds-side-nav-item>
  <mds-side-nav-item icon="mi/outline/how-to-vote" icon-current="mi/baseline/how-to-vote" label="Elettorale">
    <mds-side-nav-item href="/elettorale/liste" label="Liste"></mds-side-nav-item>
  </mds-side-nav-item>
</mds-side-nav-group>
```

#### Following the Opening of a Section

A product that keeps the sections open from page to page listens to their opening and closing.

```html
<mds-side-nav-item id="anagrafe" icon="mi/outline/badge" icon-current="mi/baseline/badge" label="Anagrafe">
  <mds-side-nav-item href="/anagrafe/residenti" label="Residenti"></mds-side-nav-item>
</mds-side-nav-item>

<script>
  const section = document.getElementById('anagrafe');
  section.expanded = preferences.openSections.includes('anagrafe');
  section.addEventListener('mdsSideNavItemExpand', () => preferences.open('anagrafe'));
  section.addEventListener('mdsSideNavItemCollapse', () => preferences.close('anagrafe'));
</script>
```

#### The Link Out to the Platform

In the `platform` slot of the column, under its head: an arrow back before the name of the platform.

```html
<mds-side-nav>
  <mds-text slot="head" typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-side-nav-item slot="platform" href="https://space.example.it" icon="mi/baseline/arrow-back" label="Torna a Maggioli Space"></mds-side-nav-item>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>
```


### 3. Mistakes

Common incorrect uses of `<mds-side-nav-item>`. Each entry pairs the wrong form with the right one and a one-line reason. System-wide rules (boolean-as-string, shadow piercing, Tailwind color utilities, raw native event listening) live in [`docs/agents/mistakes.md`](../../../../../../docs/agents/mistakes.md) - they apply here too but are not repeated.

#### Do Not Give an `href` to a Section with Pages Beneath

A section is a link to its page or the button that opens its pages, never both: with pages beneath, the row only opens them and the `href` is not followed. Its main page is the first of its pages.

```html
<!-- INCORRECT -->
<mds-side-nav-item href="/anagrafe" icon="mi/outline/badge" label="Anagrafe">
  <mds-side-nav-item href="/anagrafe/residenti" label="Residenti"></mds-side-nav-item>
</mds-side-nav-item>

<!-- CORRECT -->
<mds-side-nav-item icon="mi/outline/badge" label="Anagrafe">
  <mds-side-nav-item href="/anagrafe" label="Panoramica"></mds-side-nav-item>
  <mds-side-nav-item href="/anagrafe/residenti" label="Residenti"></mds-side-nav-item>
</mds-side-nav-item>
```

#### Do Not Mark the Current Link by Hand

`current` gives the row its accent, its filled icon and `aria-current`; a class, a colour or an `aria-current` written on the item marks nothing the column knows about.

```html
<!-- INCORRECT -->
<mds-side-nav-item href="/certificati" icon="mi/outline/verified-user" label="Certificati" class="text-accent-emphasis" aria-current="page"></mds-side-nav-item>

<!-- CORRECT -->
<mds-side-nav-item href="/certificati" icon="mi/outline/verified-user" icon-current="mi/baseline/verified-user" label="Certificati" current></mds-side-nav-item>
```

#### Do Not Write the Count in the Name

The badge stands at the end of the row and becomes a dot in the narrow column; a number in `label` reads as part of the name and is cut with it.

```html
<!-- INCORRECT -->
<mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche (12)"></mds-side-nav-item>

<!-- CORRECT -->
<mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche" count="12" count-label="da lavorare"></mds-side-nav-item>
```

#### Do Not Count a Total

A count says how many items wait for the person (to sign, to check); a total of the section is always there and teaches the person to ignore the badge.

```html
<!-- INCORRECT -->
<mds-side-nav-item href="/anagrafe" icon="mi/outline/badge" label="Anagrafe" count="48210" count-label="residenti"></mds-side-nav-item>

<!-- CORRECT -->
<mds-side-nav-item href="/anagrafe" icon="mi/outline/badge" label="Anagrafe"></mds-side-nav-item>
```

#### Do Not Leave a Row Without an Icon in a Collapsible Column

The narrow column shows the icons alone: a row without one is an empty square. In a fixed column every row has its icon or none does.

```html
<!-- INCORRECT -->
<mds-side-nav collapsible>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
    <mds-side-nav-item href="/scadenze" label="Scadenze"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>

<!-- CORRECT -->
<mds-side-nav collapsible>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
    <mds-side-nav-item href="/scadenze" icon="mi/outline/event" label="Scadenze"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>
```

#### Do Not Give an Icon to a Page Beneath a Section

The pages beneath a section stand on the line of their section, indented; an icon breaks the line and makes a page look like a section.

```html
<!-- INCORRECT -->
<mds-side-nav-item icon="mi/outline/badge" label="Anagrafe">
  <mds-side-nav-item href="/anagrafe/residenti" icon="mi/outline/people" label="Residenti"></mds-side-nav-item>
</mds-side-nav-item>

<!-- CORRECT -->
<mds-side-nav-item icon="mi/outline/badge" label="Anagrafe">
  <mds-side-nav-item href="/anagrafe/residenti" label="Residenti"></mds-side-nav-item>
</mds-side-nav-item>
```



## Properties

| Property             | Attribute      | Description                                                                                                                                                                    | Type                                          | Default     |
| -------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------- | ----------- |
| `count`              | `count`        | The number of things waiting in the section, as the badge shows it (`12`, `99+`): a dot while the column is narrow, and part of the name of the link                           | `string \| undefined`                         | `undefined` |
| `countLabel`         | `count-label`  | What the number counts, read after it in the name of the link: `count="12"` and `count-label="da lavorare"` name it "Pratiche, 12 da lavorare"                                 | `string \| undefined`                         | `undefined` |
| `current`            | `current`      | Whether the link leads to the page on screen (`current` or `"page"`), in the accent, or to the section that holds it (`"section"`), in the tone of the others, as `mds-button` | `"page" \| "section" \| boolean \| undefined` | `undefined` |
| `expanded`           | `expanded`     | Whether the pages beneath the section are open; they open by themselves when one of them is current                                                                            | `boolean \| undefined`                        | `false`     |
| `href`               | `href`         | The address the link leads to; a section with pages beneath follows none, it opens them                                                                                        | `string \| undefined`                         | `undefined` |
| `icon`               | `icon`         | The icon of the link, outline (`mi/outline/...`): a row of the sections has one, a page beneath a section none                                                                 | `string \| undefined`                         | `undefined` |
| `iconCurrent`        | `icon-current` | The icon of the link when it is current, filled (`mi/baseline/...`); without it, `icon`                                                                                        | `string \| undefined`                         | `undefined` |
| `label` _(required)_ | `label`        | The name of the link                                                                                                                                                           | `string`                                      | `undefined` |


## Events

| Event                    | Description                                      | Type                                     |
| ------------------------ | ------------------------------------------------ | ---------------------------------------- |
| `mdsSideNavItemCollapse` | Emitted when the pages beneath the section close | `CustomEvent<MdsSideNavItemEventDetail>` |
| `mdsSideNavItemExpand`   | Emitted when the pages beneath the section open  | `CustomEvent<MdsSideNavItemEventDetail>` |


## Slots

| Slot | Description                                                                |
| ---- | -------------------------------------------------------------------------- |
|      | The pages beneath the section, each an `mds-side-nav-item` without an icon |


## Shadow Parts

| Part      | Description                                                                       |
| --------- | --------------------------------------------------------------------------------- |
| `"link"`  | The `mds-button` of the row: the link, or the button that opens the pages beneath |
| `"pages"` | The list of the pages beneath the section                                         |


## CSS Custom Properties

| Name                                     | Description                                                                             |
| ---------------------------------------- | --------------------------------------------------------------------------------------- |
| `--mds-side-nav-item-arrow-color`        | The colour of the arrow of a section with pages beneath, the one of the name of its row |
| `--mds-side-nav-item-dot-color`          | The colour of the dot that stands for the count while the column is narrow              |
| `--mds-side-nav-item-dot-radius`         | The radius of the dot that stands for the count, a circle                               |
| `--mds-side-nav-item-pages-border-color` | The colour of the line beside the pages beneath a section                               |


## Dependencies

### Depends on

- [mds-dropdown](../mds-dropdown)
- [mds-text](../mds-text)
- [mds-button](../mds-button)
- [mds-badge](../mds-badge)
- [mds-icon](../mds-icon)
- [mds-tooltip](../mds-tooltip)

### Graph
```mermaid
graph TD;
  mds-side-nav-item --> mds-dropdown
  mds-side-nav-item --> mds-text
  mds-side-nav-item --> mds-button
  mds-side-nav-item --> mds-badge
  mds-side-nav-item --> mds-icon
  mds-side-nav-item --> mds-tooltip
  mds-button --> mds-icon
  mds-button --> mds-spinner
  mds-button --> mds-text
  mds-badge --> mds-text
  mds-tooltip --> mds-text
  style mds-side-nav-item fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

Built with love @ [Gruppo Maggioli](https://www.maggioli.com) from [R&D Department](https://www.maggioli.com/it-it/chi-siamo/ricerca-sviluppo)
