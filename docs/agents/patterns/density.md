---
# A domain of the design language (#1189): the format and the commands are in
# docs/PATTERNS.md, "A domain of the design language". The check says what is still missing:
# nx run stencil:check.patterns (after nx run stencil:build).
id: density
kind: design-language
title: Density
layer: magma
status: decided
need: >-
  Fit more or less on a screen without changing how its parts relate: more for a product that
  shows a lot at once, less for a person who needs more room to point.
principle: >-
  A density is a multiplier for each group of components, containers, controls and markers,
  set from outside: each component multiplies the parts that follow its group, and the type
  stays as it is.
keywords: [density, compact, standard, comfortable, dense, roomy, multiplier, group, target size, data grid density]
assumptions:
  - "Three multipliers carry it, one per group of components (#691): --magma-density-container, --magma-density-control and --magma-density-marker, numbers with no unit, 1 by default, inherited; each component names its group with @density."
  - "The type is not part of a density: a person who needs larger text enlarges the text."
components: []
related: [rhythm]
validated-on: []

variables:
  level:
    values: [compact, standard, comfortable]
    means: "The multipliers in force where the element stands, as the product or a region of the page set them (scope)."

cases:
  - id: compact
    level: compact
    where: "the three multipliers at 0.75: between fields 450, the inset of a card 450, a button (size md) 825 high, level with a field of its size, an input (size lg) 1050, a checkbox 450"
    serves: flexible
    carried-by: [--magma-density-container, --magma-density-control, --magma-density-marker]
    carried-by-planned: [mds-pref-density]
  - id: standard
    level: standard
    where: "the three multipliers at 1, the default: between fields 600, a button (size md) 900 high, an input (size lg) 1200, a checkbox 600; the values of Magma as they are"
    serves: flexible
    carried-by: [--magma-density-container, --magma-density-control, --magma-density-marker]
  - id: comfortable
    level: comfortable
    where: "the three multipliers at 1.25: between fields 750, a button (size md) 1125 high, an input (size lg) 1500, a checkbox 750; the level where the default button passes 1100, the target of WCAG 2.5.5 (AAA)"
    serves: [inclusive, flexible]
    carried-by: [--magma-density-container, --magma-density-control, --magma-density-marker]
    carried-by-planned: [mds-pref-density]

gaps: []
not-applicable: []

always-true:
  - id: groups
    rule: "Three groups, each with its multiplier: container (cards, dialogs, tables, notes: their insets and the spaces around their content), control (buttons, fields, tabs: their height and their padding), marker (badges, chips, checkboxes, switches, avatars: their size and their padding). Each component names its group; a part takes the one of its parent unless it names its own; what follows the text or is sized by its author (text, links, images, icons) follows none."
    serves: [intuitive, flexible]
    checked-by: review
  - id: scale
    rule: "A component multiplies each of its spaces by the multiplier of its group, where it uses it: at 1 not a pixel moves. The same multiplier on the three groups keeps the proportions of the standard density, and rhythm/step-ratio holds; a different one per group is a choice of the product, so that no group is too large or too small next to the others."
    serves: [intuitive, flexible]
    checked-by: review
  - id: rhythm
    rule: "Each relation of the rhythm follows the group of what it separates: inset, title-content, content-actions, between-containers, between-groups and between-sections the containers; between-fields, label-control and inline the controls; between-markers the markers. The rhythm tokens stay literals, so a product that changes --spacing does not move them, and the multiplier applies where a relation is used, so a region follows its own."
    serves: flexible
    checked-by: review
  - id: controls
    rule: "The controls follow the multiplier of the controls. Those that stand in one row (button, button dropdown, the fields, tab, paginator, radial menu) share one height per size, the same in each at every density: the greater of the whole height times the multiplier and the line of a field (600) plus the rest of the height times the multiplier. A field never goes under its line, the text keeps its size, and a button stands level with the field of its size; the padding follows the multiplier."
    serves: [intuitive, flexible]
    checked-by: review
  - id: markers
    rule: "The markers (a checkbox, a switch, a badge, the space between two markers) follow the multiplier of the markers; a marker stays centred on the first line of its label at every level."
    serves: [inclusive, intuitive]
    checked-by: review
  - id: levels
    rule: "Three named levels give the same multiplier to the three groups: compact 0.75, standard 1 (the default), comfortable 1.25. A product may set other values, and one per group; the names are not sm, md and lg, which belong to the size of a component."
    serves: [inclusive, flexible]
    checked-by: review
  - id: scope
    rule: "Three layers choose the density, in the order system < theme < person: the product for all of it (the multipliers on :root, in its overrides layer), a region for a part of the page (the multipliers on any element), the person with mds-pref-density (pref-density-<level> on html)."
    serves: [inclusive, flexible]
    checked-by: review
  - id: region
    rule: "An explicit choice of the person wins over the regions: mds-pref-density takes auto (the default, the density of the product with its regions), compact, standard or comfortable, and a level the person chose applies everywhere, a compact region included."
    serves: inclusive
    checked-by: review
  - id: dense-targets
    rule: "At compact a checkbox is 450, under the 600 of WCAG 2.5.8: it passes by the spacing exception while the centres of two neighbouring checkboxes stand at least 600 apart. A list or a table that selects its rows with bare checkboxes keeps its rows at least 600 high."
    serves: inclusive
    checked-by: review

open-choices:
  - { id: product-density, default: "standard, 1 on the three groups", may: "set compact, comfortable or a multiplier of its own per group for the whole product, on :root in its overrides layer" }
  - { id: region-density, default: "the density of the product", may: "set the multipliers on a part of the page (a dense table, a side bar)" }

situations:
  - { situation: "A management application whose people work through long tables all day", case: compact, note: "the multipliers of the product, or on the table only" }
  - { situation: "A form of a public service a citizen fills in once", case: standard }
  - { situation: "A person who points with difficulty chooses more room in the preferences", case: comfortable, note: "it applies everywhere, the compact regions included (region)" }
---

# Density

**A density is a multiplier for each group of components, containers, controls and markers, set from outside: each component multiplies the parts that follow its group, and the type stays as it is.**

## When to use it

When a product, a part of a page or a person needs more or less on the screen: a management
application whose people scan long tables all day, a dense table inside an ordinary page, a
person who points with difficulty and needs larger targets. Density settles what changes and
who chooses it; the relations themselves are the domain of the rhythm, which a density scales
and never redefines.

Not here: the size of one component (`size`, a choice of the composition, not of the
density), the size of the text, which a density never touches, and the radius of a group, which
a theme sets (`--magma-radius-container`, `-control`, `-marker`, the theming guide).

## What decides it

One question: which multipliers are in force where the element stands. The product sets them
on `:root`, a region of the page may set its own on any element, and the person will override
both from the preferences (#1710). Each component multiplies the spaces of its group by them;
everything else follows by itself.

## Cases

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

| Variable | Values | Means |
| --- | --- | --- |
| `level` | `compact`, `standard`, `comfortable` | The multipliers in force where the element stands, as the product or a region of the page set them (scope). |

A case that leaves a variable out holds for any of its values.

| Case | When | Where | Use | Serves | Carried by |
| --- | --- | --- | --- | --- | --- |
| `compact` | level: compact | the three multipliers at 0.75: between fields 450, the inset of a card 450, a button (size md) 825 high, level with a field of its size, an input (size lg) 1050, a checkbox 450 |  | flexible | `--magma-density-container`, `--magma-density-control`, `--magma-density-marker`; planned: mds-pref-density |
| `standard` | level: standard | the three multipliers at 1, the default: between fields 600, a button (size md) 900 high, an input (size lg) 1200, a checkbox 600; the values of Magma as they are |  | flexible | `--magma-density-container`, `--magma-density-control`, `--magma-density-marker` |
| `comfortable` | level: comfortable | the three multipliers at 1.25: between fields 750, a button (size md) 1125 high, an input (size lg) 1500, a checkbox 750; the level where the default button passes 1100, the target of WCAG 2.5.5 (AAA) |  | inclusive, flexible | `--magma-density-container`, `--magma-density-control`, `--magma-density-marker`; planned: mds-pref-density |

No gaps: every combination has a case or is not applicable.

## Parts

The three levels, as measured on the built components (`standard`) and as the multipliers give
them (the other two):

| | `compact` | `standard` | `comfortable` |
| --- | --- | --- | --- |
| The three multipliers | 0.75 | 1 | 1.25 |
| `rhythm/between-markers` | 75 | 100 | 125 |
| `rhythm/inline`, `title-content`, `label-control` | 225 | 300 | 375 |
| `rhythm/between-containers` | 300 | 400 | 500 |
| `rhythm/between-fields`, `rhythm/inset` | 450 | 600 | 750 |
| `rhythm/between-groups` | 750 | 1000 | 1250 |
| `rhythm/between-sections` | 1200 | 1600 | 2000 |
| `mds-button` (size `md`), height | 825 | 900 | 1125 |
| `mds-input` (size `lg`), height: the one of `lg`, as `mds-button` | 1050 | 1200 | 1500 |
| Checkbox icon | 450 | 600 | 750 |
| Badge padding, block / inline | 75 / 150 | 100 / 200 | 125 / 250 |

The steps of `compact` and `comfortable` are not steps of the sizing scale (225, 450, 750):
that is expected, a space is measured at its density (`rhythm/ladder-only`).

### The height of a size

The controls that stand in one row share one height per size, so that a field and a button of
the same size stand level at every density (`controls`, decided on 2026-12-21): `mds-button` and
what renders one (`mds-tab-item`, `mds-radial-menu`), `mds-button-dropdown`, the fields
(`mds-input`, `mds-input-select`, `mds-input-date`, `mds-input-date-range`, the cells of
`mds-input-otp`) and `mds-paginator-item`. Each reads it from one sheet of the components instead
of computing it: the greater of the whole height times the multiplier of the controls and the
line of a field (600) plus the rest of the height times the multiplier. Under 1 the line wins,
so a field never goes under its text; over 1 the whole height, so `comfortable` keeps the
default button past 1100 (`levels`).

| Size | `compact` | `standard` | `comfortable` |
| --- | --- | --- | --- |
| `sm` | 675 | 700 | 875 |
| `md` | 825 | 900 | 1125 |
| `lg` | 1050 | 1200 | 1500 |
| `xl` | 1125 | 1300 | 1625 |

A chip and a filter item are not in the family: a chip is a piece of metadata, not a control of
the row, and neither has the height of a size.

The groups, the multiplier each follows, and what it moves:

| Group | Multiplier | Components (by `@density`) | What moves |
| --- | --- | --- | --- |
| `container` | `--magma-density-container` | card, modal, banner, table, dropdown, tooltip, toast, note, accordion, header, calendar... (57) | insets, gaps, the rhythm around and between containers |
| `control` | `--magma-density-control` | button, input, select, date, tab, paginator, breadcrumb, filter, tree... (35) | heights and padding; between fields, label and control, inline |
| `marker` | `--magma-density-marker` | badge, chip, label, checkbox, radio, switch, avatar, notification, spinner, progress... (18) | sizes and padding; between markers |
| `none` | none | text, link, quote, bibliography, img, icon, emoji, book, hr, separator (10) | nothing: they follow the text or the size their author gives |

What stays at every density, whatever the group: the borders and the rings (hairlines under one
step, 100), the shadows and the filters (the depth axis, #1711), the radii (a theme sets them
per group), the type, the icons beside a text, the widths of a layout (a column, the maximum of
a dialog: the domain of the widths).

Who chooses, and how:

| Layer | Who | How |
| --- | --- | --- |
| Product | the product, for all of it | the three multipliers on `:root`, in its overrides layer; a named theme will carry them (#694) |
| Region | the product, for a part of the page | the multipliers on any element: they inherit |
| Preference | the person, for themself | mds-pref-density (#1710), next to the other `mds-pref-*`, publishes `pref-density-<level>` on `html`; `auto` keeps the product's density |

## Always true

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

These hold in every product: a product layer cannot change them.

| Id | Rule | Serves | Carried by | Checked by |
| --- | --- | --- | --- | --- |
| `groups` | Three groups, each with its multiplier: container (cards, dialogs, tables, notes: their insets and the spaces around their content), control (buttons, fields, tabs: their height and their padding), marker (badges, chips, checkboxes, switches, avatars: their size and their padding). Each component names its group; a part takes the one of its parent unless it names its own; what follows the text or is sized by its author (text, links, images, icons) follows none. | intuitive, flexible | the guide | review |
| `scale` | A component multiplies each of its spaces by the multiplier of its group, where it uses it: at 1 not a pixel moves. The same multiplier on the three groups keeps the proportions of the standard density, and rhythm/step-ratio holds; a different one per group is a choice of the product, so that no group is too large or too small next to the others. | intuitive, flexible | the guide | review |
| `rhythm` | Each relation of the rhythm follows the group of what it separates: inset, title-content, content-actions, between-containers, between-groups and between-sections the containers; between-fields, label-control and inline the controls; between-markers the markers. The rhythm tokens stay literals, so a product that changes --spacing does not move them, and the multiplier applies where a relation is used, so a region follows its own. | flexible | the guide | review |
| `controls` | The controls follow the multiplier of the controls. Those that stand in one row (button, button dropdown, the fields, tab, paginator, radial menu) share one height per size, the same in each at every density: the greater of the whole height times the multiplier and the line of a field (600) plus the rest of the height times the multiplier. A field never goes under its line, the text keeps its size, and a button stands level with the field of its size; the padding follows the multiplier. | intuitive, flexible | the guide | review |
| `markers` | The markers (a checkbox, a switch, a badge, the space between two markers) follow the multiplier of the markers; a marker stays centred on the first line of its label at every level. | inclusive, intuitive | the guide | review |
| `levels` | Three named levels give the same multiplier to the three groups: compact 0.75, standard 1 (the default), comfortable 1.25. A product may set other values, and one per group; the names are not sm, md and lg, which belong to the size of a component. | inclusive, flexible | the guide | review |
| `scope` | Three layers choose the density, in the order system < theme < person: the product for all of it (the multipliers on :root, in its overrides layer), a region for a part of the page (the multipliers on any element), the person with mds-pref-density (pref-density-<level> on html). | inclusive, flexible | the guide | review |
| `region` | An explicit choice of the person wins over the regions: mds-pref-density takes auto (the default, the density of the product with its regions), compact, standard or comfortable, and a level the person chose applies everywhere, a compact region included. | inclusive | the guide | review |
| `dense-targets` | At compact a checkbox is 450, under the 600 of WCAG 2.5.8: it passes by the spacing exception while the centres of two neighbouring checkboxes stand at least 600 apart. A list or a table that selects its rows with bare checkboxes keeps its rows at least 600 high. | inclusive | the guide | review |

## Open choices

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

The default decides these; a product layer may narrow them.

| Id | Default | A product may |
| --- | --- | --- |
| `product-density` | standard, 1 on the three groups | set compact, comfortable or a multiplier of its own per group for the whole product, on :root in its overrides layer |
| `region-density` | the density of the product | set the multipliers on a part of the page (a dense table, a side bar) |

## Situations

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

Situations every application has, each with its case: they give the examples, the texts and the keywords. The situations of a product's own domain go in its layer.

| Situation | Case |
| --- | --- |
| A management application whose people work through long tables all day | `compact`: the multipliers of the product, or on the table only |
| A form of a public service a citizen fills in once | `standard` |
| A person who points with difficulty chooses more room in the preferences | `comfortable`: it applies everywhere, the compact regions included (region) |

## Accessibility

- `comfortable` exists for the people who point with difficulty: the default button reaches
  1100, the target of WCAG 2.5.5 (AAA), and the smallest targets of the screen grow with it.
- The choice of the person wins over the product (`region`): a compact table becomes
  comfortable for whoever asked for room.
- At `compact` the smallest control, `size="sm"`, stays at 675, over the 600 of WCAG 2.5.8:
  the height of a size never goes under the line of a field.
- At `compact` the checkbox is under the 600 of WCAG 2.5.8 and passes by its spacing
  exception (`dense-targets`): in a compact form two checkboxes stand 1050 apart (a line of
  label plus 450).

## Magma gaps

- The preference of the person is not in Magma yet: mds-pref-density, `pref-density-<level>` on
  `html`, and the order that lets it win over a region (#1710). Until it ships, the product
  and its regions choose the density.
- A named theme cannot carry the multipliers yet: the theme format and the panel of the studio
  are #694 and #696. Until then a product sets them in its overrides layer.

## Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 2026-10-30 | A denser screen shrinks every relation of the rhythm by one factor, 3/4 for the compact density (`scale`). | The proportions stay identical, so the relations read the same at every density and `rhythm/step-ratio` holds with nothing to maintain; a further density is one more factor, not one more table, the mechanism #691 drafts for the components. Rejected: one step down for each relation (200, 300, 400, 600, 1000), whose proportions change from one relation to the next. Chosen live. https://github.com/magma-design-system/magma/issues/1189#issuecomment-6518870918 |
| 2026-10-30 | The controls shrink by the same factor as the rhythm (`controls`). | The dense screen is the same screen in proportion, one number for the rhythm and the controls; the compact button (675) lands next to `size="sm"` (700) and stays above 600, the minimum target of WCAG 2.5.8. Rejected: 7/8 for the controls (two numbers for one density); the controls left as they are (the fields dominate and the density gains little). Chosen live. https://github.com/magma-design-system/magma/issues/1189#issuecomment-6518991256 |
| 2026-10-30 | The rhythm is measured in the container unit of #691; a density is one factor on every unit (`unit`). | The container unit is already the room a container leaves around its content, which is `rhythm/inset`; the groups of #691 are roles of the components, and the rhythm is not one. Rejected: a unit of its own for the rhythm, which would let a theme widen the cards without widening the spaces between the fields, a case nobody has. https://github.com/magma-design-system/magma/issues/1189#issuecomment-6519103714 |
| 2026-10-30 | Three layers choose the density: the theme, the preference of the person (mds-pref-density), a region (`data-density`), in the order system < theme < person (`scope`). | Each layer reuses a mechanism Magma has (the named themes, `mds-pref-contrast`, `data-corner-shape`), and the units are inherited custom properties, so the components follow without being wired one by one. Rejected: the theme alone; theme and region with no preference; theme and preference with no region. https://github.com/magma-design-system/magma/issues/1189#issuecomment-6519166303 |
| 2026-10-30 | Three levels with symmetric units: `compact` 3px, `standard` 4px, `comfortable` 5px (`levels`). | `comfortable` has a reason of its own, the default button at 1100, the target of WCAG 2.5.5; the names are those of the `density` of MUI DataGrid, not the `sm`/`md`/`lg` of the size of a component. Rejected: `comfortable` at 4.5px, whose button stays under the AAA target; two levels, where a preference could only tighten. https://github.com/magma-design-system/magma/issues/1189#issuecomment-6519246975 |
| 2026-10-30 | An explicit choice of the person wins over the regions: mds-pref-density is `auto` by default, and a level the person chose applies to the regions too (`region`). | The precedence system < theme < person carried through: a region is a decision of the product, as the theme is. Who chose `comfortable` because pointing is hard gets it where the targets are densest. Rejected: the region wins inside itself, the choice of the person included. https://github.com/magma-design-system/magma/issues/1189#issuecomment-6519287396 |
| 2026-10-30 | The markers follow the density like the rhythm and the controls (`markers`); at `compact` the checkbox passes WCAG 2.5.8 by its spacing exception, and a list that selects its rows with bare checkboxes keeps its rows at least 600 high (`dense-targets`). | One factor on every unit, with no exception: the switch stays lower than the button at every level, and at `comfortable` the smallest targets grow too, the reason that level exists. Rejected: the markers unchanged at every density, where the compact switch stands taller than the button and the density has two rules. Chosen live. https://github.com/magma-design-system/magma/issues/1189#issuecomment-6519554134 |
| 2026-10-31 | The file of the domain, with the levels as its cases, each carried by the units of #691 once they ship, and the rest as always-true rules; `product-density` and `region-density` are the open choices of a product layer. | The format of #1196 and the issue of the five domains (#1197); #1189 names density as the first open choice of a product layer. |
| 2026-11-05 | The kind of the domain is `design-language`, no longer `foundation`. | Named after what the file is, a domain of the design language, not after the item of the docs site that holds it: Foundation there is the umbrella of the decisions Magma stands on (principles, accessibility, color, typography, illustration, content), and the design language is one group of it. The design language, the building blocks and the patterns together are Behavior, as the header of the studio names them (#1253). |
| 2026-12-18 | A density is a multiplier per group of components, set from outside, and each component chooses the parts that follow it and how (`groups`, `scale`): three variables, `--magma-density-container`, `-control`, `-marker`, numbers with no unit, 1 by default, with no global one. | Not everything should scale at once: with three groups of similar components a product keeps any of them from being too large or too small next to the others, as daisyUI does with its sizes per group. A number with no unit leaves every value of today as it is at 1. Rejected: one global multiplier; units in px (3, 4, 5px), which would move every component for a person whose default font size is not 16px. Replaces the units of 2026-10-30. https://github.com/magma-design-system/magma/issues/691 |
| 2026-12-18 | Each relation of the rhythm follows the group of what it separates, multiplied where it is used (`rhythm`). | The space between two fields belongs to the fields, the inset of a card to the card: a compact form tightens with its controls. Multiplied where it is used, a region follows its own density, which a token multiplied on `:root` would not. Rejected: the whole rhythm on the containers; the rhythm out of the density. Replaces "the rhythm is measured in the container unit" of 2026-10-30. https://github.com/magma-design-system/magma/issues/691 |
| 2026-12-18 | The group of a component is its `@density` tag, next to `@category`; a part takes the one of its parent; the sheets are rewritten by `nx run stencil:density`, held by `nx run stencil:check.density`, and the exception of a part is a note on its line. | The tag reaches documentation.json, where the script, the check, the guides and the studio read it, and the scaffold asks it, so a new component cannot forget it. https://github.com/magma-design-system/magma/issues/691 |
| 2026-12-18 | The shadows and the radii stay out of the density: the depth is its own axis (#1711), and the radius of a group is a theme's `--magma-radius-<group>`, unset by default so that each component keeps its own step. | A denser screen is about room, not about depth or shape; a radius per group with a value would move every component not on that step today. https://github.com/magma-design-system/magma/issues/691 |
| 2026-12-21 | The controls of a row share one height per size, read from one sheet: the greater of the whole height times the multiplier and the line of a field (600) plus the rest times the multiplier (`controls`). | Measured on the built components, each computing its own height, a size had up to four heights at 0.75 (the `md` ones at 675, 700, 800 and 825), and a field no longer stood level with the button of its size. Under 1 a field cannot shrink its line, as the density never touches the type; over 1 nothing holds the height back, and `comfortable` keeps its reason, the default button at 1125. Rejected: a sensitivity per component (1 + (d - 1) × k, k the height over 1200), which left the button 100 off the field and its heights at half pixels; the line and its padding at every level, which took the default button under the AAA target at `comfortable`. Replaces, for the heights, "the controls shrink by the same factor as the rhythm" of 2026-10-30. https://github.com/magma-design-system/magma/issues/691 |
