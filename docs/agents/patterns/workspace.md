---
# A Magma layout (#1624): the format and the commands are in docs/PATTERNS.md, "A layout".
id: workspace
kind: layout
title: Workspace
group: input
layer: magma
status: decided
need: >-
  The person works in a tool over time, changing something with its controls while its result
  stays in view, and goes from one item to the next when the tool holds several.
principle: >-
  The result is the widest region and stays in view beside the controls that change it; on a
  narrow window the controls take the window and the result stays docked in view.
keywords: [workspace, editor, editor view, tool, studio, playground, configurator, builder, theme editor, template editor, live preview, preview beside the controls, controls and result, scene, side by side, split view, three columns, list controls and preview, settings with a preview, sidebar list with an editor]
not-for:
  - need: a list beside the item it opens, with no result to judge
    use: list-and-detail
  - need: the result of a part of a page, written in the page beside the controls that change it
    use: edit-with-preview
  - need: the data of one record, read or changed on its own page
    use: record-detail
  - need: the sections of an application, reached from every page
    use: app-shell
assumptions:
  - "The result is a page or a view of the product, drawn in a document of its own (edit-with-preview, own-document), so it keeps its own layout at any width of its region."
  - "The person comes back to the tool over days and moves among its items; a task done once in steps is not a workspace."
high-stakes: false
fits: [tool-over-time]
components: [mds-button, mds-text, mds-list, mds-list-item, mds-input-field, mds-input, mds-input-select, mds-preview, mds-tab, mds-tab-item]
used-by: [edit-with-preview]
related: [edit-with-preview, list-and-detail, app-shell, record-detail, widths]
validated-on: [studio]

variables:
  list:
    values: [beside, none]
    means: "Does the tool hold several items of one kind (the colours of a theme, the themes, the templates), listed beside the controls of the one open?"
  room:
    values: [wide, narrow]
    means: "Is the window wide enough for the regions side by side: from the desktop breakpoint (1024 px), where mds-preview stands in its column; under it, it docks?"

regions:
  - id: bar
    required: true
    what: "the bar of the application (`app-shell`), following the window: `--magma-width-page: none` on the element that holds the bar and the view, so the content of the bar and the regions start on one edge (`widths`, `workspace`); the view under it as tall as the window"
    narrow:
      becomes: menu
      what: "the bar of `app-shell` on a narrow window: its items in its menu"
  - id: list
    when: { list: beside }
    required: true
    what: "the items, the list of `list-and-detail`: a column of `w-side-column` (240 px) at the start edge, named by what it lists, with its own scroll; at its head the action that adds an item, then its groups and their items, each a link to its address, the one open current; the button that folds it on a narrow window stays hidden"
    use:
      - "mds-button type=button variant=dark tone=weak icon-position=right label=<the name of the item open>"
      - "mds-button type=button variant=primary tone=outline"
      - "mds-text typography=part tag=h2"
      - "mds-list marker=none"
      - mds-list-item
      - "mds-button href=<the address of the item> variant=dark tone=text"
      - "mds-button href=<the address of the item> variant=dark tone=text current"
    narrow:
      becomes: folded
      what: "one button above the controls, across their column, named by the item open with an arrow at its end; pressed, the list takes the place of the controls, Add at its head; choosing an item closes it and moves the focus to the name of the item (`list-and-detail`, folded)"
  - id: controls
    required: true
    what: "the controls of the open item at the start edge, or after the list, with its own scroll, two parts of the room after the list against three of the result and never wider than the column of a form (`max-w-form`): the name of the item, the heading of the view, with its menu and a line of what it does, then its fields in sections, each under its heading"
    use:
      - "mds-text typography=page tag=h1 tabindex=-1"
      - "mds-button type=button variant=dark tone=text aria-label=<the actions, naming the item>"
      - "mds-text typography=detail tag=p"
      - "mds-text typography=section tag=h2"
      - mds-input-field
      - mds-input
      - "mds-input type=color"
      - mds-input-select
    narrow:
      becomes: stacked
      what: "the controls take the window, in one column under the folded list, and the styles keep room under the last one for the docked result"
  - id: result
    required: true
    what: "the result, the widest region: `mds-preview` in three parts of the room after the list against two of the controls, as tall as the window under the bar, never scrolling with the controls; its title and, in its head, the conditions it is judged under (`edit-with-preview`)"
    use:
      - "mds-preview label=<what the result shows and under which conditions> headline=<the title of the result>"
      - "mds-tab slot=conditions size=sm"
      - "mds-tab-item label=<the condition>"
    narrow:
      becomes: docked
      what: "the same mds-preview docked small at the bottom of the window, over the controls and always in view, with its title and its lens: the lens zooms it to the width of the window, its conditions coming in once it has grown, and the focus moving back to a control shrinks it"

always-true:
  - id: result-widest
    rule: "On a wide window the result is the widest region of the view: the list and the controls keep their columns, the result takes the rest, never a column of the width of a form."
    checked-by: review
  - id: own-scroll
    rule: "On a wide window each column scrolls on its own under the bar, the list and the controls; the result keeps the whole height and never scrolls away from the controls that move it."
    checked-by: review
  - id: change-and-see
    rule: "On a narrow window the person still changes a value and sees its effect on the same screen: the controls take the window and the result stays docked in view; never one region at a time behind a bar of tabs, never the result stacked under the last control."
    checked-by: review
  - id: one-navigation
    rule: "The narrow form adds no navigation of its own: the list folds into its button above the controls, the bar keeps its menu, the result docks; no mds-tab-bar to switch the regions."
    checked-by: review
  - { id: result-in-view, from: edit-with-preview }
  - { id: own-document, from: edit-with-preview }
  - { id: controls-first, from: edit-with-preview }
  - { id: reflow, from: widths }
  - { id: workspace, from: widths }
  - { id: form, from: widths }
  - { id: one-h1, from: titles }
  - { id: page, from: titles }
  - { id: section, from: titles }
  - { id: part, from: titles }
  - { id: between-fields, from: rhythm }

open-choices:
  - id: dock
    default: "bottom-right, the end corner of the window"
    may: "bottom-left, when the end corner already holds something that floats (a help or a chat button)"

situations:
  - { id: colours, situation: "The colours of a theme in their groups: the colours listed, the controls of the one open, a page of the product painted with them", list: beside, room: wide }
  - { id: colours-narrow, situation: "The same colours on a phone", list: beside, room: narrow }
  - { situation: "One theme of an application, its colours and its texts judged on one of its pages, with no list", use: edit-with-preview }
---

# Workspace

**The result is the widest region and stays in view beside the controls that change it; on a narrow window the controls take the window and the result stays docked in view.**

## When to use it

A tool the person works in over time, changing something while judging its result: the colours
of a theme on a page of the product, the themes of an application, the templates of the notices
of an office beside the message as it arrives. The controls and the result stand side by side,
the result the widest; when the tool holds several items of one kind, their list stands at the
start edge, beside the controls of the one open.

Something else fits better:

- a list beside the item it opens, with no result to judge: `list-and-detail`;
- the result of a part of a page (a message, a card), written in the page beside its controls:
  `edit-with-preview`, case `beside-in-page`;
- the data of one record, read or changed on its own page: `record-detail`;
- a task done once, in steps: not a workspace (`mds-stepper-bar`, `form-and-validation`).

## What decides it

- **Whether the tool holds a list** of items of one kind (`list`): the list of `list-and-detail`
  stands at the start edge, beside the controls of the one open; without it, the controls start
  the view.
- **The room of the window** (`room`): from the desktop breakpoint (1024 px) the regions stand
  side by side, the result in the rest of the window; under it `mds-preview` docks, so the view
  takes its narrow form. The threshold is the breakpoint at which `mds-preview` docks, a media
  query of the window: the regions follow it, so the view has one form at a time.

## Regions

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

| Variable | Values | Means |
| --- | --- | --- |
| `list` | `beside`, `none` | Does the tool hold several items of one kind (the colours of a theme, the themes, the templates), listed beside the controls of the one open? |
| `room` | `wide`, `narrow` | Is the window wide enough for the regions side by side: from the desktop breakpoint (1024 px), where mds-preview stands in its column; under it, it docks? |

It fits a tool the person works in over time, going back and forth. Used by `edit-with-preview`.

A region shows where its When holds, in this order: a required one always, the others when there is something to put in them. On a narrow window (`room: narrow`) each becomes what its last column says, its components the same when it names none.

| Region | When | Required | What | Use | On a narrow window |
| --- | --- | --- | --- | --- | --- |
| `bar` | any | yes | the bar of the application (`app-shell`), following the window: `--magma-width-page: none` on the element that holds the bar and the view, so the content of the bar and the regions start on one edge (`widths`, `workspace`); the view under it as tall as the window |  | menu: the bar of `app-shell` on a narrow window: its items in its menu |
| `list` | list: beside | yes | the items, the list of `list-and-detail`: a column of `w-side-column` (240 px) at the start edge, named by what it lists, with its own scroll; at its head the action that adds an item, then its groups and their items, each a link to its address, the one open current; the button that folds it on a narrow window stays hidden | `mds-button type=button variant=dark tone=weak icon-position=right label=<the name of the item open>`, `mds-button type=button variant=primary tone=outline`, `mds-text typography=part tag=h2`, `mds-list marker=none`, `mds-list-item`, `mds-button href=<the address of the item> variant=dark tone=text`, `mds-button href=<the address of the item> variant=dark tone=text current` | folded: one button above the controls, across their column, named by the item open with an arrow at its end; pressed, the list takes the place of the controls, Add at its head; choosing an item closes it and moves the focus to the name of the item (`list-and-detail`, folded) |
| `controls` | any | yes | the controls of the open item at the start edge, or after the list, with its own scroll, two parts of the room after the list against three of the result and never wider than the column of a form (`max-w-form`): the name of the item, the heading of the view, with its menu and a line of what it does, then its fields in sections, each under its heading | `mds-text typography=page tag=h1 tabindex=-1`, `mds-button type=button variant=dark tone=text aria-label=<the actions, naming the item>`, `mds-text typography=detail tag=p`, `mds-text typography=section tag=h2`, `mds-input-field`, `mds-input`, `mds-input type=color`, `mds-input-select` | stacked: the controls take the window, in one column under the folded list, and the styles keep room under the last one for the docked result |
| `result` | any | yes | the result, the widest region: `mds-preview` in three parts of the room after the list against two of the controls, as tall as the window under the bar, never scrolling with the controls; its title and, in its head, the conditions it is judged under (`edit-with-preview`) | `mds-preview label=<what the result shows and under which conditions> headline=<the title of the result>`, `mds-tab slot=conditions size=sm`, `mds-tab-item label=<the condition>` | docked: the same mds-preview docked small at the bottom of the window, over the controls and always in view, with its title and its lens: the lens zooms it to the width of the window, its conditions coming in once it has grown, and the focus moving back to a control shrinks it |

## Layout

- **On a wide window**: the bar on top, following the window (`widths`, `workspace`); under it
  the regions in columns as tall as the window: the list (`w-side-column`, 240 px), then the room left
  shared two to three, the controls `minmax(0, 2fr)` and never wider than the column of a form
  (`max-w-form`), the result `minmax(0, 3fr)`, the widest at every wide width. The list and the
  controls scroll each on its own, the result keeps the whole height. The gap
  between the columns is the gap between sections of the rhythm (`gap-between-sections`); the
  page frame gives the gutters (`page-frame`).
- **On a narrow window**: one column. The bar keeps its menu; the list folds into one button
  above the controls, named by the item open (`list-and-detail`, folded); the controls take the
  window, and the styles keep room under the last one (`base.css`, no padding the page writes)
  for the result, docked small at the bottom in `mds-preview`, which the lens zooms to the width
  of the window. The person changes a
  value and sees its effect without leaving the screen.
- **The order of reading** is the order of the regions: the list, the controls, the result
  (`edit-with-preview`, `controls-first`).

## Behaviour over time

- **Choosing an item** in the list opens its controls beside it; the result shows it at once.
  On a narrow window the list closes and the focus moves to the name of the item, the heading of
  the view.
- **Changing a value** changes the result at once (`edit-with-preview`); on a narrow window the
  docked result follows too.
- **The lens**: on a narrow window it zooms the result to the width of the window, its conditions
  coming in once it has grown; pressed again, or with the focus back on a control, it shrinks.

## Always true

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

These hold in every product: a product layer cannot change them.

| Id | Rule | Checked by |
| --- | --- | --- |
| `result-widest` | On a wide window the result is the widest region of the view: the list and the controls keep their columns, the result takes the rest, never a column of the width of a form. | review |
| `own-scroll` | On a wide window each column scrolls on its own under the bar, the list and the controls; the result keeps the whole height and never scrolls away from the controls that move it. | review |
| `change-and-see` | On a narrow window the person still changes a value and sees its effect on the same screen: the controls take the window and the result stays docked in view; never one region at a time behind a bar of tabs, never the result stacked under the last control. | review |
| `one-navigation` | The narrow form adds no navigation of its own: the list folds into its button above the controls, the bar keeps its menu, the result docks; no mds-tab-bar to switch the regions. | review |
| `result-in-view` | The result stays in view while the person changes a control: it never scrolls away from the controls that move it. (from `edit-with-preview`) | review |
| `own-document` | A change or a condition that reaches the page is shown in a document of its own (an iframe), so it never moves the controls: the editor keeps its own theme, mode and language. (from `edit-with-preview`) | review |
| `controls-first` | The controls come first in reading and Tab order, at the start edge; the result follows them. (from `edit-with-preview`) | review |
| `reflow` | Every view works on a window 320 CSS px wide, as WCAG 2.2, 1.4.10 Reflow (AA) asks: no sideways scroll of the page, no content nor function lost; what needs two dimensions to be used or understood (a wide table, the preview of a page at its own width) scrolls inside its own region. A layout says what each of its regions becomes there, and a product layer cannot drop it. (from `widths`) | review |
| `workspace` | the whole window under the bar, the gutter of `600` at its sides: `--magma-width-page: none` on the element that holds the bar and the page, so `page-frame` and the content of `mds-header-bar` follow the window together and start on one edge; the controls in the column of a form at the start edge, the result in the rest (the layout `workspace`, the pattern `edit-with-preview`) (from `widths`) |  |
| `form` | `max-w-form` on the form, the width of the text around it (`56ch`, 532 px at 16 px); its fields take the whole column, and its row of actions stands at the end of the column (`actions/place`) (from `widths`) |  |
| `one-h1` | The title of the page is its h1, and the only one. (from `titles`) | review |
| `page` | the style `h3` (30px), the tag `h1` (from `titles`) |  |
| `section` | the style `h5` (20px), the tag of its place in the outline (`h2` under the page) (from `titles`) |  |
| `part` | the style `h6` (16px, weight 700), the tag of its place (`h2` under the page, `h3` in a section); the components that draw a part give it already (the headline of mds-banner in the page, mds-push-notification-item, mds-file); an item of an accordion is a part, `h6` by default, its `tag` the level of its place (`h3` under a section `h2`) (from `titles`) |  |
| `between-fields` | `gap-between-fields` (600) between two fields of a form, or two rows of data (from `rhythm`) |  |

## Open choices

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

The default decides these; a product layer may narrow them.

| Id | Default | A product may |
| --- | --- | --- |
| `dock` | bottom-right, the end corner of the window | bottom-left, when the end corner already holds something that floats (a help or a chat button) |

## Situations

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

Situations every application has, each with the regions it shows: they give the examples, the texts and the keywords. The situations of a product's own domain go in its layer.

| Id | Situation | Regions |
| --- | --- | --- |
| `colours` | The colours of a theme in their groups: the colours listed, the controls of the one open, a page of the product painted with them | `bar`, `list`, `controls`, `result` |
| `colours-narrow` | The same colours on a phone | `bar`, `list`, `controls`, `result` |
|  | One theme of an application, its colours and its texts judged on one of its pages, with no list | not here: `edit-with-preview` |

## Accessibility

- The list is a landmark named by what it lists (`list-and-detail`, `named-regions`); the
  controls a section named by the name of the item, the h1 of the view; the result a region
  named by its `label` (`mds-preview`).
- The fold says what it holds and its state: its label is the item open, `aria-expanded` says
  whether the list is open, `aria-controls` names the list.
- The docked result is not a dialog: the controls behind stay usable and keep the focus; the
  focus never hides under it, since moving to a control shrinks it.

## Content

- The name of the item is the same in the list, in the heading of the view and in the fold.
- The title of the result says what it is ("Scena", "Anteprima"), its `label` what it shows and
  under which conditions ("Il colore primary su una pagina del prodotto, in chiaro").

## Magma gaps

- The images of the previews are drawn in a frame 960 px wide (#1243), under the desktop
  breakpoint: the image of a wide situation shows the narrow form; `render_preview` at 1280 px
  shows it wide.
- An item of the list takes only an icon before its name: a swatch waits on #1518, as in
  `list-and-detail`.

## Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 2026-11-30 | A workspace: the list, the controls (the column of a form, capped), the result the widest region, still, fluid | vittorio, on the review of the studio of #1397 (`.claude/research/design-decisions-register.md`, line 5, in the main checkout); the arrangement of `edit-with-preview` and of the case `workspace` of `widths`, moved to a layout (#1487, part 3; #1624). |
| 2026-12-02 | On a narrow window: the list folded into a button above the controls, the controls take the window, the result docked small at the bottom in `mds-preview` with its lens; no `mds-tab-bar` | vittorio, "B, scena agganciata", on the rendered comparison of Colours at 390 px (`.claude/research/shots/studio-wireframes/colours-narrow/confronto-forme-strette.png`; register line 20, superseding line 7): on a phone it keeps the loop "I change a value and see its effect" without changing screen, uses two cases already decided (`list-and-detail` folded, `edit-with-preview` docked-small) and leaves one navigation. |
| 2026-12-02 | The threshold is the desktop breakpoint of the window, 1024 px | `mds-preview` docks under it (its Description, "Docked under the desktop breakpoint"), so the regions take their narrow form at the same width; the list of `list-and-detail` folds at its own container threshold elsewhere. |
| 2026-12-02 | Two situations with a preview, the list beside on a wide and a narrow window; the editor with no list is shown by `edit-with-preview` | The pilot of #1624 (2026-12-02): the decision B was taken on a workspace with a list; the previews of an editor with no list are those of `edit-with-preview` (beside-own-page, docked-small), not copied here. |
| 2026-12-02 | After the list, the controls and the result share the room two to three, the controls capped at the column of a form | The rule `result-widest` with the controls in the column of a form: at 1280 px a whole column of a form (532 px) beside the list leaves the result narrower than the controls, which the first render of the pilot showed; 2fr against 3fr is the simplest split that keeps the result the widest from the threshold (1024 px) up, and the cap keeps the fields at the reading measure on a wide window. To confirm with vittorio on the render. |
