# mds-side-nav-group



<!-- Auto Generated Below -->


## Overview

A group of the sections of `mds-side-nav`, its links under a label; while the column is narrow
the label is read and not shown, and a line parts the group from the one before it.

## Usage

### 1. Description

The `<mds-side-nav-group>` web component is a group of the sections of [`<mds-side-nav>`](../../mds-side-nav): its links, each an [`<mds-side-nav-item>`](../../mds-side-nav-item), in a list under a heading that names it. It replaces a heading and an `mds-list` written by hand in the column.

#### Semantic Behavior

- **A part of the column**: a direct child of `<mds-side-nav>`, in its default slot for the groups of the sections, or in its `foot` slot for the sections used seldom.
- **A list named by its heading**: the links render in a list (`role="list"`, each link a `listitem`), named by the heading of `label` through `aria-labelledby`; without `label`, a plain list.
- **The narrow column**: while the column is narrow the heading is read and not shown, and a line parts the group from the group of the sections before it; the column sets both, and the group passes the narrow column on to its links.

#### Properties & Visual Configurations

- **`label`**: the subject the links have in common (Sportello, Registri); leave it out only for the group of the foot, or for a column with a single group.
- **`tag`**: the level of the heading in the outline of the page; `h2` by default, under the `h1` of the page. Pick another level only when the page outline needs it.


### 2. Examples

Correct and idiomatic ways to use the `<mds-side-nav-group>` component. The examples assume a working knowledge of the shared component rules in [`docs/agents/conventions.md`](../../../../../../docs/agents/conventions.md); the column around them is [`<mds-side-nav>`](../../mds-side-nav).

#### Groups of the Sections

The canonical form: a group for each subject, in the order of the work, each named by its label.

```html
<mds-side-nav>
  <mds-text slot="head" typography="h6" tag="p">Servizi demografici</mds-text>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche"></mds-side-nav-item>
    <mds-side-nav-item href="/certificati" icon="mi/outline/verified-user" icon-current="mi/baseline/verified-user" label="Certificati" current></mds-side-nav-item>
  </mds-side-nav-group>
  <mds-side-nav-group label="Registri">
    <mds-side-nav-item href="/anagrafe" icon="mi/outline/badge" icon-current="mi/baseline/badge" label="Anagrafe"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>
```

#### The Group of the Foot

The sections used seldom, at the foot of the column: a group without a label, in the `foot` slot.

```html
<mds-side-nav>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche"></mds-side-nav-item>
  </mds-side-nav-group>
  <mds-side-nav-group slot="foot">
    <mds-side-nav-item href="/impostazioni" icon="mi/outline/settings" icon-current="mi/baseline/settings" label="Impostazioni"></mds-side-nav-item>
    <mds-side-nav-item href="/assistenza" icon="mi/outline/help-outline" icon-current="mi/baseline/help-outline" label="Assistenza"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>
```

#### Another Level of Heading

A page whose outline puts the navigation under a heading of its own gives the groups the next level.

```html
<mds-side-nav-group label="Sportello" tag="h3">
  <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" icon-current="mi/baseline/assignment" label="Pratiche"></mds-side-nav-item>
</mds-side-nav-group>
```


### 3. Mistakes

Common incorrect uses of `<mds-side-nav-group>`. Each entry pairs the wrong form with the right one and a one-line reason. System-wide rules (boolean-as-string, shadow piercing, Tailwind color utilities, raw native event listening) live in [`docs/agents/mistakes.md`](../../../../../../docs/agents/mistakes.md) - they apply here too but are not repeated.

#### Do Not Write the Heading by Hand

The group draws its heading from `label` and names its list with it; a heading in the slot becomes an item of the list, names nothing, and stays on screen in the narrow column.

```html
<!-- INCORRECT -->
<mds-side-nav-group>
  <mds-text typography="part" tag="h2">Sportello</mds-text>
  <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
</mds-side-nav-group>

<!-- CORRECT -->
<mds-side-nav-group label="Sportello">
  <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
</mds-side-nav-group>
```

#### Do Not Slot Buttons or Anchors

A group holds `mds-side-nav-item` only: an `mds-button` or an `<a>` is no item of its list, and the narrow column does not reach it.

```html
<!-- INCORRECT -->
<mds-side-nav-group label="Sportello">
  <mds-button href="/pratiche" icon="mi/outline/assignment" variant="dark" tone="text">Pratiche</mds-button>
</mds-side-nav-group>

<!-- CORRECT -->
<mds-side-nav-group label="Sportello">
  <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
</mds-side-nav-group>
```

#### Do Not Set `narrow` or `separated`

The column sets both on its groups, from its own state and from the order of the groups; set by hand they are overwritten, or leave a group narrow in a wide column.

```html
<!-- INCORRECT -->
<mds-side-nav collapsible narrow>
  <mds-side-nav-group label="Sportello" narrow>...</mds-side-nav-group>
  <mds-side-nav-group label="Registri" narrow separated>...</mds-side-nav-group>
</mds-side-nav>

<!-- CORRECT -->
<mds-side-nav collapsible narrow>
  <mds-side-nav-group label="Sportello">...</mds-side-nav-group>
  <mds-side-nav-group label="Registri">...</mds-side-nav-group>
</mds-side-nav>
```

#### Do Not Use a Group Outside the Column

Without `<mds-side-nav>` around it the group has no navigation landmark, no narrow column and no drawer; for a list of links elsewhere in a page use `mds-list` with `mds-button` links.

```html
<!-- INCORRECT -->
<aside>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
  </mds-side-nav-group>
</aside>

<!-- CORRECT -->
<mds-side-nav>
  <mds-side-nav-group label="Sportello">
    <mds-side-nav-item href="/pratiche" icon="mi/outline/assignment" label="Pratiche"></mds-side-nav-item>
  </mds-side-nav-group>
</mds-side-nav>
```



## Properties

| Property | Attribute | Description                                                                                                          | Type                                                        | Default     |
| -------- | --------- | -------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ----------- |
| `label`  | `label`   | The label of the group, a heading that names its list; a group without one is a plain list, as the links of the foot | `string \| undefined`                                       | `undefined` |
| `tag`    | `tag`     | The level of the heading of `label` in the outline of the page                                                       | `"h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6" \| undefined` | `'h2'`      |


## Slots

| Slot | Description                                         |
| ---- | --------------------------------------------------- |
|      | The links of the group, each an `mds-side-nav-item` |


## Shadow Parts

| Part      | Description                       |
| --------- | --------------------------------- |
| `"label"` | The label of the group, a heading |
| `"list"`  | The list of the links             |


## Dependencies

### Depends on

- [mds-separator](../mds-separator)
- [mds-text](../mds-text)

### Graph
```mermaid
graph TD;
  mds-side-nav-group --> mds-separator
  mds-side-nav-group --> mds-text
  style mds-side-nav-group fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

Built with love @ [Gruppo Maggioli](https://www.maggioli.com) from [R&D Department](https://www.maggioli.com/it-it/chi-siamo/ricerca-sviluppo)
