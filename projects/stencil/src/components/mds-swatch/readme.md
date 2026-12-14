# mds-swatch



<!-- Auto Generated Below -->


## Overview

A small marker of one colour, the colour of a value of the product (a family, a category, a
step of a palette): named for assistive technology by its label and its value, with an inset
edge that keeps it visible on any surface, whatever its colour.

## Usage

### 1. Description

The `<mds-swatch>` web component is the Magma Design System's marker of one colour: a small circle or rounded square filled with a colour of the product (a family of colours, a category, a calendar, a step of a palette), named for assistive technology by the name of the colour and its value. It has no native analogue: it stands where a hand-made coloured `<span>` would.

#### Semantic Behavior

- **One colour, no other content**: the swatch draws the colour it is given and nothing else: no text, no icon, no slot. The name of the colour, when the page shows it, is text beside the swatch.
- **An image with a name**: the swatch is announced as an image named by `label` and the value of `color`, as `fondo #ffffff`; without a label, by the value alone. Without a colour, or with a value no browser reads as one, the name ends with the words for "no colour" in the language of the page.
- **Decorative where a text already names it**: inside a chip whose label names the colour, or a field that shows its code, the swatch repeats what the text says: hide it with `aria-hidden="true"` on the element, as `mds-chip` and `mds-input type="color"` do.
- **An edge that holds on any surface**: the colour fills the box and the inset edge of Magma (`shadow-inset-edge`, a line inside the box in the ink of the mode at a translucent alpha) is drawn over it, so a white swatch stays visible on a white card and a black one on a dark page. The edge follows the mode and the contrast preference by itself; the colour is drawn as it is given, in every mode and theme.
- **No colour, the edge alone**: without a colour, or with a value that is not one, the box is empty and the edge draws its outline.
- **A row of swatches** stands at the rhythm between markers, `gap-between-markers` (`docs/agents/conventions.md`), on one line or wrapping.

#### Properties & Visual Configurations

- **`color`** is a value of the product, any CSS colour (`#2f6fd0`, `rgb(47 111 208)`, `oklch(55% 0.2 260)`, `var(--calendar-holidays)`), not a role of Magma: a swatch shows a colour as data, so it does not follow `variant` or the mode. A colour of the interface (a status, an accent) is said with the component that holds it, not with a swatch.
- **`label`** names the colour in the words of the product (`fondo`, `kaolin`, `Calendario ferie`), the first half of the accessible name; keep the value out of it, the swatch adds it.
- **`shape`**: `circle` (default) for a colour on its own or beside a name; `square`, the rounded corners of the markers, for steps of a palette or a scale, where the squares read as one strip.
- **`size`**: `md` (default) stands in running text and beside a label, as large as the glyph of an icon; `sm` for dense lists and rows of many colours; `lg` for a colour that is the subject of the view, a picker or the sample of a field.
- **`tooltip`** shows the accessible name in a tooltip, to the pointer and to the keyboard: the swatch enters the order of the keyboard, and its target grows to 24px around the drawing, which keeps its size, with a margin that keeps the targets of a row apart (a row of small swatches with tooltips is wider than one without). Turn it on where nothing beside the swatch names the colour, a row or a grid of swatches; leave it off where a text already does, or a row of many swatches becomes as many stops of the Tab key.


### 2. Examples

Correct and idiomatic ways to use `<mds-swatch>`, from the most common to the most specialized. The shared component rules are in [`docs/agents/conventions.md`](../../../../../../docs/agents/conventions.md).

#### A Colour Beside Its Name

Use a swatch at the default size before the name of a colour, in a list or a definition: the text names it, so the swatch is hidden from assistive technologies and the name is read once.

```html
<div class="flex items-center gap-inline">
  <mds-swatch color="#a89586" aria-hidden="true"></mds-swatch>
  <mds-text typography="detail">fireclay #a89586</mds-text>
</div>
```

#### A Colour Named by the Swatch

Use `label` when nothing beside the swatch names the colour: the swatch is announced as `fondo #ffffff`, the name and the value.

```html
<mds-swatch color="#ffffff" label="fondo"></mds-swatch>
```

#### A Row of Swatches

Use a row at `gap-between-markers` for the colours of one group, a family or the palette of a theme; turn on `tooltip` so the pointer and the keyboard both read the name of each.

```html
<div class="flex flex-wrap items-center gap-between-markers">
  <mds-swatch color="#f4f1ec" label="porcelain" tooltip></mds-swatch>
  <mds-swatch color="#9aa3ad" label="kaolin" tooltip></mds-swatch>
  <mds-swatch color="#a89586" label="fireclay" tooltip></mds-swatch>
  <mds-swatch color="#1b1d22" label="ink" tooltip></mds-swatch>
</div>
```

#### The Steps of a Palette

Use `shape="square"` for the steps of a scale, where the squares read as one strip, at `size="sm"` when the steps are many.

```html
<div class="flex items-center gap-between-markers">
  <mds-swatch shape="square" size="sm" color="oklch(95% 0.03 260)" label="100"></mds-swatch>
  <mds-swatch shape="square" size="sm" color="oklch(80% 0.09 260)" label="300"></mds-swatch>
  <mds-swatch shape="square" size="sm" color="oklch(62% 0.16 260)" label="500"></mds-swatch>
  <mds-swatch shape="square" size="sm" color="oklch(45% 0.15 260)" label="700"></mds-swatch>
  <mds-swatch shape="square" size="sm" color="oklch(28% 0.09 260)" label="900"></mds-swatch>
</div>
```

#### The Colour Under Edit

Use `size="lg"` for the colour that is the subject of the view, beside the field or the picker that changes it; without a value yet the swatch draws its edge alone.

```html
<div class="flex items-center gap-inline">
  <mds-swatch size="lg" color="#2f6fd0" label="Colore del calendario"></mds-swatch>
  <mds-input type="color" value="#2f6fd0" aria-label="Colore del calendario"></mds-input>
</div>
```

#### A Colour of the Product From a Custom Property

Use a `var()` when the product keeps its colours in custom properties: the swatch reads it where it stands. Name it with `label`: the text of a `var()` is not a value a person reads.

```html
<mds-swatch color="var(--calendar-holidays)" label="Calendario ferie"></mds-swatch>
```

#### A Colour in a Chip

Inside a chip, give the colour to `swatch`: the chip draws an `mds-swatch` where the icon goes and its label names the colour.

```html
<mds-chip label="kaolin" swatch="#9aa3ad" selectable></mds-chip>
```


### 3. Mistakes

Common incorrect uses of `<mds-swatch>`. Each entry pairs the wrong form with the right one and a one-line reason. System-wide rules live in [`docs/agents/mistakes.md`](../../../../../../docs/agents/mistakes.md): they apply here too but are not repeated.

#### Do Not Draw a Swatch by Hand

A coloured `<span>` picks its own size, shape and edge, and has no name: an opaque grey ring beside the colour vanishes on a surface of the same grey, and nothing tells a screen reader which colour it is. `mds-swatch` draws the edge of Magma, tuned once for every mode and contrast, and names the colour.

```html
<!-- INCORRECT -->
<span class="inline-block size-400 rounded-full border border-border-default" style="background: #a89586"></span>

<!-- CORRECT -->
<mds-swatch color="#a89586" label="fireclay"></mds-swatch>
```

#### Do Not Put the Value in the Label

The swatch adds the value to the label: a label that holds it too is read twice, `fondo #ffffff #ffffff`.

```html
<!-- INCORRECT -->
<mds-swatch color="#ffffff" label="fondo #ffffff"></mds-swatch>

<!-- CORRECT -->
<mds-swatch color="#ffffff" label="fondo"></mds-swatch>
```

#### Do Not Name Twice What the Text Beside It Names

Beside a text that names the colour, a named swatch makes a screen reader say the colour twice. Hide the swatch: the text is the name.

```html
<!-- INCORRECT -->
<mds-swatch color="#9aa3ad" label="kaolin"></mds-swatch>
<mds-text typography="detail">kaolin</mds-text>

<!-- CORRECT -->
<mds-swatch color="#9aa3ad" aria-hidden="true"></mds-swatch>
<mds-text typography="detail">kaolin</mds-text>
```

#### Do Not Say a State With a Swatch

A swatch draws a colour of the product as it is given: a status painted with it does not follow the mode, the named theme or the contrast preference, and its name says a colour, not a state. Say a state with the component that holds it.

```html
<!-- INCORRECT -->
<mds-swatch color="#d32f2f" label="Errore"></mds-swatch>

<!-- CORRECT -->
<mds-badge label="Errore" variant="error" tone="strong"></mds-badge>
```

#### Do Not Add a Ring Around It

The edge is drawn inside the box, over the colour, in the ink of the mode: a border or a ring added from outside doubles it and makes the swatch larger than its size.

```html
<!-- INCORRECT -->
<mds-swatch color="#ffffff" label="fondo" class="ring-1 ring-border-default"></mds-swatch>

<!-- CORRECT -->
<mds-swatch color="#ffffff" label="fondo"></mds-swatch>
```

#### Do Not Turn On the Tooltip in a Long Row

With `tooltip` every swatch is a stop of the Tab key: in a long row, a palette of forty steps, the keyboard crosses forty stops to leave it. Name the row once and keep the tooltips for a few swatches, or show the names as text.

```html
<!-- INCORRECT -->
<div class="flex flex-wrap gap-between-markers">
  <mds-swatch shape="square" size="sm" color="oklch(95% 0.03 260)" label="100" tooltip></mds-swatch>
  <!-- ... thirty-eight more ... -->
  <mds-swatch shape="square" size="sm" color="oklch(28% 0.09 260)" label="900" tooltip></mds-swatch>
</div>

<!-- CORRECT -->
<div class="flex flex-wrap gap-between-markers">
  <mds-swatch shape="square" size="sm" color="oklch(95% 0.03 260)" label="100"></mds-swatch>
  <!-- ... thirty-eight more ... -->
  <mds-swatch shape="square" size="sm" color="oklch(28% 0.09 260)" label="900"></mds-swatch>
</div>
```



## Properties

| Property  | Attribute | Description                                                                                                                                                                                                                                                                                                                                  | Type                                | Default     |
| --------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ----------- |
| `color`   | `color`   | The colour the swatch draws, any CSS colour (`#2f6fd0`, `rgb(47 111 208)`, `oklch(55% 0.2 260)`): a value of the product, drawn as it is given in every mode and theme. It is the second half of the accessible name. Without one, or with a value that is not a colour, the swatch draws its edge alone and its name says it has no colour. | `string \| undefined`               | `undefined` |
| `label`   | `label`   | The name of the colour (`fondo`, `kaolin`), the first half of the accessible name: the swatch is announced as an image named by the label and the value, `fondo #ffffff`. Without a label the value alone names it.                                                                                                                          | `string \| undefined`               | `undefined` |
| `shape`   | `shape`   | The shape of the swatch: `circle`, or `square`, the square with the rounded corners of the markers.                                                                                                                                                                                                                                          | `"circle" \| "square" \| undefined` | `'circle'`  |
| `size`    | `size`    | The size of the swatch, from the markers: `sm`, `md` (the size of the glyph of an icon in running text), `lg`.                                                                                                                                                                                                                               | `"lg" \| "md" \| "sm" \| undefined` | `'md'`      |
| `tooltip` | `tooltip` | Shows the accessible name in a tooltip while the pointer is over the swatch or the keyboard focuses it: the swatch enters the order of the keyboard, so the tooltip is reached by both, and its target grows to 24px around the drawing, with the room to keep it apart from the next.                                                       | `boolean \| undefined`              | `false`     |


## CSS Custom Properties

| Name                  | Description                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------ |
| `--mds-swatch-radius` | The radius of the swatch: the full one of a circle, a small step of the scale for a square |
| `--mds-swatch-shadow` | The edge of the swatch, drawn inside its box over its colour                               |


## Dependencies

### Used by

 - [mds-chip](../mds-chip)
 - [mds-input](../mds-input)
 - [mds-pref-theme-item](../mds-pref-theme-item)

### Depends on

- [mds-tooltip](../mds-tooltip)

### Graph
```mermaid
graph TD;
  mds-swatch --> mds-tooltip
  mds-tooltip --> mds-text
  mds-chip --> mds-swatch
  mds-input --> mds-swatch
  mds-pref-theme-item --> mds-swatch
  style mds-swatch fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

Built with love @ [Gruppo Maggioli](https://www.maggioli.com) from [R&D Department](https://www.maggioli.com/it-it/chi-siamo/ricerca-sviluppo)
