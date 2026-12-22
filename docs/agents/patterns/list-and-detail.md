---
# A Magma layout (#1624): the format and the commands are in docs/PATTERNS.md, "A layout".
id: list-and-detail
kind: layout
title: List and detail
group: data
layer: magma
status: decided
need: >-
  The person picks one item of a short list and reads or changes it beside the list, going from
  one item to the next without losing the list.
principle: >-
  The list stays beside the item it opens and marks it as current; the address holds the item,
  and a change holds as it is made.
keywords: [list and detail, master detail, master-detail, list beside, side list, sidebar list, selected item, current item, edit beside the list, groups of items, templates, roles and permissions, recent conversations, inbox, settings of an item, two panes]
not-for:
  - need: the sections of an application, reached from every page
    use: app-shell
  - need: finding items in a long list by searching, filtering and paging, each opening as a page
    use: list-with-filters
  - need: one record read and acted on, on its own page, changed with Edit and saved with a button
    use: record-detail
  - need: the result of an editor kept in view beside the controls that change it
    use: edit-with-preview
  - need: the head of the page, its title and its actions
    use: page-header
assumptions:
  - "The list holds a few dozen items at most, which the person scans with the eye, in groups when they have them: a list to search goes to list-with-filters."
  - "The person goes often from one item to another, so the list is worth its room beside the detail."
  - "A change applies as it is made, to the item or to a draft of the whole set saved elsewhere (the bar of an editor); an item saved with a button of its own opens as a page: record-detail."
high-stakes: false
fits: [tool-over-time]
components: [mds-button, mds-list, mds-list-item, mds-text, mds-details, mds-input-field, mds-input-select, mds-input, mds-card, mds-card-header, mds-card-content, mds-card-footer]
used-by: [workspace]
related: [workspace, record-detail, list-with-filters, edit-with-preview, empty-state, confirm-action, app-shell, page-header, item-list]
validated-on: [studio]

variables:
  room:
    values: [wide, narrow]
    means: "Is the element that holds the list and the detail wide enough for both side by side: from 768 px (the container 3xl), where the detail keeps the row of actions of its head inside its gutters beside the list?"

regions:
  - id: list
    required: true
    what: "the list in a column of `w-side-column` (240 px) at the start edge of the window under the bar, an aside named by what it lists, with a border at its end and its own scroll; at its head the action that adds an item; then, when the items have an overview (all of them at once), its link, the first entry of the list; then each group, its heading and the link to its page elsewhere when it has one, then its items, each a link to its address, the one on screen current; choosing an item opens it beside, the list staying as it was"
    use:
      - "mds-button type=button variant=primary tone=outline"
      - "mds-text typography=part tag=h2"
      - "mds-button href=<the page of the group> variant=dark tone=text size=sm aria-label=<the group, and where it opens>"
      - "mds-list marker=none"
      - mds-list-item
      - "mds-button href=<the address of the item> variant=dark tone=text"
      - "mds-button href=<the address of the item> variant=dark tone=text current"
      - "mds-button href=<the address of the overview> variant=dark tone=text"
    narrow:
      becomes: folded
      what: "one button above the page, across its column, named by the item on screen with an arrow at its end that says whether the list is open; pressed, the list takes the place of the page, as wide as the page, Add at its head; choosing an item closes it and moves the focus to the heading of the detail"
      use:
        - "mds-button type=button variant=dark tone=weak icon-position=right label=<the name of the item on screen>"
        - "mds-button type=button variant=primary tone=outline"
        - "mds-text typography=part tag=h2"
        - "mds-list marker=none"
        - mds-list-item
        - "mds-button href=<the address of the item> variant=dark tone=text"
        - "mds-button href=<the address of the item> variant=dark tone=text current"
  - id: detail
    required: true
    what: "the detail beside the list, in the rest of the window with the gutters of the page: the head of the page, then the item, its name, the heading of the detail, with its menu, under it what it does and, closed, what it reaches, then every field in line in the column of a form; when the overview is current, all the items at once, each a card that opens it"
    use:
      - "mds-text typography=section tag=h2"
      - "mds-button type=button variant=dark tone=text aria-label=<the actions, naming the item>"
      - "mds-text typography=detail tag=p"
      - mds-details
      - "mds-text slot=title typography=detail tag=span"
      - mds-input-field
      - mds-input-select
      - mds-input
      - "mds-input type=textarea"
      - mds-card
      - mds-card-header
      - "mds-text typography=part tag=h3"
      - mds-card-content
      - mds-card-footer
      - "mds-button href=<the address of the item> variant=primary tone=outline"
    narrow:
      becomes: stacked
      what: "the page under the fold: the detail of the wide form in one column, its heading where the focus lands when the list closes"
      use:
        - "mds-text typography=section tag=h2 tabindex=-1"
        - "mds-button type=button variant=dark tone=text aria-label=<the actions, naming the item>"
        - "mds-text typography=detail tag=p"
        - mds-input-field
        - mds-input
        - "mds-input type=textarea"

always-true:
  - id: current-marked
    rule: "The item on screen is marked in the list by current on its mds-button, one item at a time, the same in the list and in the button that folds it: never by a tone, a class or an aria-current written by hand, never by disabled."
    checked-by: review
  - id: address-holds-item
    rule: "The address holds the item on screen: each item of the list is a link to it, so a reload, Back and a shared link open the same item; an address that names no item opens the first entry of the list: the overview when the items have one, else the first item."
    checked-by: review
  - id: change-holds
    rule: "A change in the detail applies as it is made and is still there when the person comes back to the item: opening another item never asks to save, and never loses what was written."
    checked-by: review
  - id: list-stays
    rule: "The list stays as it was while another item opens: its scroll, its groups and its order; only the mark of the current item moves."
    checked-by: review
  - id: add-at-head
    rule: "The action that adds an item stands at the head of the list, the primary action of that part; the item added opens at once as the current one, its first field ready to fill."
    checked-by: review
  - id: named-regions
    rule: "The list is a region named by what it lists (an aside with its aria-label), its groups headed by their name; the detail is a section named by the heading of the item."
    checked-by: review
  - { id: one-h1, from: titles }
  - { id: start-edge, from: widths }
  - { id: reflow, from: widths }
  - { id: form, from: widths }
  - { id: page, from: titles }
  - { id: section, from: titles }
  - { id: part, from: titles }
  - { id: part-primary, from: actions }
  - { id: destructive-in-menu, from: actions }
  - { id: between-fields, from: rhythm }
  - { id: between-groups, from: rhythm }

open-choices:
  - id: opens-first
    default: "the first entry of the list, when the address names none: the overview when the items have one, else the first item"
    may: "open the item the person had open last, kept by the application, when the address names none"

situations:
  - { id: beside, situation: "The templates of the notices of an office, in groups by service, each changed beside the list", room: wide }
  - { id: folded, situation: "The same templates on a phone", room: narrow }
  - { id: overview, situation: "The same templates, all of them first: Tutti i modelli, the first entry of the list, open on arrival", room: wide }
  - { situation: "No item yet in the list", use: empty-state }
  - { situation: "An address that names an item deleted meanwhile", use: empty-state }
---

# List and detail

**The list stays beside the item it opens and marks it as current; the address holds the item, and a change holds as it is made.**

## When to use it

A list of a few dozen items that the person goes through one at a time, reading or changing each
beside the list: the templates of the notices of an office, the roles of an application and
their permissions, the colours of a theme in their groups, the recent conversations of a chat.
The list chooses what the page shows, not where to go: it stays beside the item it opens, marks
it, and the person goes from one item to the next without leaving it.

Something else fits better:

- the sections of an application, reached from every page: `app-shell`, whose bar is the
  navigation;
- a long list to search, filter and page, each item opening as a page of its own:
  `list-with-filters` and `record-detail`;
- one record with a process, its actions and its history, changed with Edit and saved with a
  button: `record-detail`;
- an editor whose result is judged while changing it: `edit-with-preview` (the detail of this
  pattern can be one, its result beside the fields where the page has room).

## What decides it

- Whether the list and the detail stand side by side. The list takes `w-side-column` (`--magma-width-side-column`, 240 px, 15rem at 16 px): the names
  of its items and a mark before them. The detail keeps at least the row of actions of its head
  (`--container-actions`, 23.75rem) inside the gutters of the page (`--magma-width-page-gutter`,
  1.5rem on each side): 41.75rem with the list, which the scale rounds up to its next step, the
  container `3xl` (768 px). From there the list stands beside; under it, it folds above the page.
  The threshold is a container query on the element that holds the two, so it holds inside a
  shell with columns of its own, as in the studio.

## Regions

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

| Variable | Values | Means |
| --- | --- | --- |
| `room` | `wide`, `narrow` | Is the element that holds the list and the detail wide enough for both side by side: from 768 px (the container 3xl), where the detail keeps the row of actions of its head inside its gutters beside the list? |

It fits a tool the person works in over time, going back and forth. Used by `workspace`.

A region shows where its When holds, in this order: a required one always, the others when there is something to put in them. On a narrow window (`room: narrow`) each becomes what its last column says, its components the same when it names none.

| Region | When | Required | What | Use | On a narrow window |
| --- | --- | --- | --- | --- | --- |
| `list` | any | yes | the list in a column of `w-side-column` (240 px) at the start edge of the window under the bar, an aside named by what it lists, with a border at its end and its own scroll; at its head the action that adds an item; then, when the items have an overview (all of them at once), its link, the first entry of the list; then each group, its heading and the link to its page elsewhere when it has one, then its items, each a link to its address, the one on screen current; choosing an item opens it beside, the list staying as it was | `mds-button type=button variant=primary tone=outline`, `mds-text typography=part tag=h2`, `mds-button href=<the page of the group> variant=dark tone=text size=sm aria-label=<the group, and where it opens>`, `mds-list marker=none`, `mds-list-item`, `mds-button href=<the address of the item> variant=dark tone=text`, `mds-button href=<the address of the item> variant=dark tone=text current`, `mds-button href=<the address of the overview> variant=dark tone=text` | folded: one button above the page, across its column, named by the item on screen with an arrow at its end that says whether the list is open; pressed, the list takes the place of the page, as wide as the page, Add at its head; choosing an item closes it and moves the focus to the heading of the detail; `mds-button type=button variant=dark tone=weak icon-position=right label=<the name of the item on screen>`, `mds-button type=button variant=primary tone=outline`, `mds-text typography=part tag=h2`, `mds-list marker=none`, `mds-list-item`, `mds-button href=<the address of the item> variant=dark tone=text`, `mds-button href=<the address of the item> variant=dark tone=text current` |
| `detail` | any | yes | the detail beside the list, in the rest of the window with the gutters of the page: the head of the page, then the item, its name, the heading of the detail, with its menu, under it what it does and, closed, what it reaches, then every field in line in the column of a form; when the overview is current, all the items at once, each a card that opens it | `mds-text typography=section tag=h2`, `mds-button type=button variant=dark tone=text aria-label=<the actions, naming the item>`, `mds-text typography=detail tag=p`, `mds-details`, `mds-text slot=title typography=detail tag=span`, `mds-input-field`, `mds-input-select`, `mds-input`, `mds-input type=textarea`, `mds-card`, `mds-card-header`, `mds-text typography=part tag=h3`, `mds-card-content`, `mds-card-footer`, `mds-button href=<the address of the item> variant=primary tone=outline` | stacked: the page under the fold: the detail of the wide form in one column, its heading where the focus lands when the list closes; `mds-text typography=section tag=h2 tabindex=-1`, `mds-button type=button variant=dark tone=text aria-label=<the actions, naming the item>`, `mds-text typography=detail tag=p`, `mds-input-field`, `mds-input`, `mds-input type=textarea` |

## Layout

- **The list**: an `aside` named by what it lists, at the start edge, in a column of
  `w-side-column` (240 px, `widths`) with a border at its end and its own scroll, so the detail scrolls apart. At its head
  the action that adds an item, `mds-button variant="primary" tone="outline"` across the column
  (`actions`, `part-primary`). Then each group: its heading (`titles`, `part`) and, when the
  group has a page of its own (its settings), an icon button beside it named by the group and
  where it opens; then its items, in an `mds-list marker="none"`, one `mds-list-item` each.
- **The overview**: when the items are worth seeing all at once (the whole palette, all the
  themes), the list opens with the link to that view, under Add and above the groups, outside
  them: an `mds-button href` like an item, its mark an icon of the whole
  (`mi/baseline/view-module`), named after the set ("Tutti i temi"). Current, the detail shows
  every item at once, a card each (`surfaces`, `card`) whose link opens it beside the list. A
  list whose items are not worth seeing together has no overview, and opens on its first item.
- **An item**: an `mds-button href variant="dark" tone="text"` across the column, its name after
  its mark (an icon for the kind of item: the channel, the type), the one on screen `current`.
  The items keep the order of their domain (chromatic in the studio), the same at every visit.
- **The detail**: the rest of the window, with the gutters of the page: the head of the page
  (`page-header`), then the item: its name, the heading of the detail (`titles`, `section`), with
  its menu beside it (Duplicate, then Delete last after a separator: `actions`,
  `destructive-in-menu`); under it a line of what the item does and, when the item reaches other
  things, an `mds-details` closed with their count in its title ("Usato da 3 servizi"); then
  every field in line, in the column of a form (`widths`, `form`). A field whose value comes from
  elsewhere (the group, the whole set) says so on a line under it, with a link to where it is
  decided, until `form-and-validation` decides the inherited value.
- **On a narrow window** (under the threshold, `room: narrow`): the list folds into one
  `mds-button tone="weak"` across the column above the page, its label the name of the item on
  screen, its arrow at the end (`icon-position="right"`) pointing down when the list is closed
  and up when it is open, with `aria-expanded` and `aria-controls` on the list; pressed, the list
  takes the place of the page. The page under it is the detail in one column. One page at every
  width, one address, one h1.
- **Inside a workspace** (the layout `workspace`), the list is its list region, beside the
  controls of the item instead of its detail, and folds the same way above the controls.

## Behaviour over time

- **Arriving**: the address names the item to open; an address that names none opens the first
  entry of the list, the overview when the items have one, else the first item (a product may
  open the last one the person had open: `opens-first`).
- **Choosing an item**: its link changes the address and the detail beside shows it; the list
  keeps its scroll and its order, and only the mark of the current item moves. The current item
  does nothing when pressed again (`current`). Where the list is beside, the focus stays on the
  item, as in the studio; where it is folded, the list closes and the focus moves to the heading
  of the detail.
- **Changing it**: a change applies as it is made, to the item or to the draft of the whole set;
  the person opens another item and comes back, and finds what they wrote. Nothing asks to save
  on the way out of an item: an item saved with a button of its own is `record-detail`.
- **Adding one**: Add opens the new item at once as the current one, in its place in the order,
  its first field ready; an item that needs data before it exists asks for it in a dialog first
  (in the studio, the colour and its group).
- **Deleting the one on screen**: from its menu, Delete last; `confirm-action` decides whether
  to ask or to undo; then the next item opens, the one before when it was the last.
- **Empty**: with no item yet there is nothing to list: the empty state of a first use takes the
  place of the list and the detail (`empty-state`, `add-the-first`), its one action adding the
  first item, which opens as after Add. An address that names an item deleted meanwhile is the
  `not-found` of `empty-state`, in the place of the detail.

## Always true

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

These hold in every product: a product layer cannot change them.

| Id | Rule | Checked by |
| --- | --- | --- |
| `current-marked` | The item on screen is marked in the list by current on its mds-button, one item at a time, the same in the list and in the button that folds it: never by a tone, a class or an aria-current written by hand, never by disabled. | review |
| `address-holds-item` | The address holds the item on screen: each item of the list is a link to it, so a reload, Back and a shared link open the same item; an address that names no item opens the first entry of the list: the overview when the items have one, else the first item. | review |
| `change-holds` | A change in the detail applies as it is made and is still there when the person comes back to the item: opening another item never asks to save, and never loses what was written. | review |
| `list-stays` | The list stays as it was while another item opens: its scroll, its groups and its order; only the mark of the current item moves. | review |
| `add-at-head` | The action that adds an item stands at the head of the list, the primary action of that part; the item added opens at once as the current one, its first field ready to fill. | review |
| `named-regions` | The list is a region named by what it lists (an aside with its aria-label), its groups headed by their name; the detail is a section named by the heading of the item. | review |
| `one-h1` | The title of the page is its h1, and the only one. (from `titles`) | review |
| `start-edge` | Capped content (text, forms) stands at the start edge of its frame, never centred inside it: the title, the text, the form and the table of a page start on the edge of the content of the bar. (from `widths`) | review |
| `reflow` | Every view works on a window 320 CSS px wide, as WCAG 2.2, 1.4.10 Reflow (AA) asks: no sideways scroll of the page, no content nor function lost; what needs two dimensions to be used or understood (a wide table, the preview of a page at its own width) scrolls inside its own region. A layout says what each of its regions becomes there, and a product layer cannot drop it. (from `widths`) | review |
| `form` | `max-w-form` on the form, the width of the text around it (`56ch`, 532 px at 16 px); its fields take the whole column, and its row of actions stands at the end of the column (`actions/place`) (from `widths`) |  |
| `page` | the style `h3` (30px), the tag `h1` (from `titles`) |  |
| `section` | the style `h5` (20px), the tag of its place in the outline (`h2` under the page) (from `titles`) |  |
| `part` | the style `h6` (16px, weight 700), the tag of its place (`h2` under the page, `h3` in a section); the components that draw a part give it already (the headline of mds-banner in the page, mds-push-notification-item, mds-file); an item of an accordion is a part, `h6` by default, its `tag` the level of its place (`h3` under a section `h2`) (from `titles`) |  |
| `part-primary` | `variant="primary" tone="outline"`, in the accent one tone under strong; a part whose action is the primary action of the view (the only card of a sign-in page) keeps `strong` (from `actions`) |  |
| `destructive-in-menu` | in the contextual menu of the entity, the last entry after an mds-separator: Elimina `variant="error" tone="text"` with its icon; the confirmation is a dialog (`confirm`) (from `actions`) |  |
| `between-fields` | `gap-between-fields` (600) between two fields of a form, or two rows of data (from `rhythm`) |  |
| `between-groups` | `gap-between-groups` (1000) between two groups of fields of one form (the fieldsets of personal data and of residence) (from `rhythm`) |  |

## Open choices

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

The default decides these; a product layer may narrow them.

| Id | Default | A product may |
| --- | --- | --- |
| `opens-first` | the first entry of the list, when the address names none: the overview when the items have one, else the first item | open the item the person had open last, kept by the application, when the address names none |

## Situations

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

Situations every application has, each with the regions it shows: they give the examples, the texts and the keywords. The situations of a product's own domain go in its layer.

| Id | Situation | Regions |
| --- | --- | --- |
| `beside` | The templates of the notices of an office, in groups by service, each changed beside the list | `list`, `detail` |
| `folded` | The same templates on a phone | `list`, `detail` |
| `overview` | The same templates, all of them first: Tutti i modelli, the first entry of the list, open on arrival | `list`, `detail` |
|  | No item yet in the list | not here: `empty-state` |
|  | An address that names an item deleted meanwhile | not here: `empty-state` |

## Accessibility

- The list is a landmark (`aside`, named by what it lists), so a screen reader reaches it from
  anywhere; its groups are headings, its items links in the Tab order, the current one announced
  as the current page (`mds-button` writes `aria-current`).
- The detail is a section named by the heading of the item; the heading takes `tabindex="-1"` so
  the focus can land on it when the folded list closes.
- The fold says what it holds and its state: its label is the item on screen, `aria-expanded`
  says whether the list is open, `aria-controls` names the list.
- The icon button of a group is named by the group and where it opens ("Il servizio Richieste,
  nelle impostazioni"); the menu of the item by the item ("Azioni di Approvata").
- No `role="listbox"` nor arrow keys: as in `mds-tree`, every item stays a Tab stop and a link,
  which a person opens in a new tab too.

## Content

- The name of an item is short and unique in its group, and the same in the list, in the heading
  of the detail, in the fold and in the address.
- The groups are named after what holds the items: the service, the office, the family.
- Add names what it adds: "Aggiungi modello", "Aggiungi colore", not "Nuovo".
- The line under the name says what the item does, for whom, when: "Arriva a chi ha inviato una
  richiesta, quando l'ufficio la approva."
- What it reaches gives its count in the title of its detail: "Usato da 3 servizi".

## Magma gaps

- `mds-button` takes only an icon before its label, and nothing after it: an item with an avatar,
  an image or a swatch (the recent conversations of #1518, the colours of the studio) and an item
  with a state or a count at its end (the badges of the studio) are drawn by hand. #1518 asks for
  the item of the list itself (`href`, `current` on the whole row, a mark at its start), widened
  to a row under the name with a preview of what counts (the colours of a theme) and a place at
  its end for a warning, only when the item has a problem. Until then an item shows an icon or
  nothing, and its state stays in its detail.
- `widths` has no threshold named after the list beside a detail: the container `3xl`, written
  here with its reason until `widths` gets it (its container).

## Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 2026-11-27 | A pattern of the group data, `list-and-detail` | vittorio, from the kind asked first; the issue #1262: the list chooses what the page shows, not where to go, so it is not `app-shell`; `item-list` opens an item as a page of its own. |
| 2026-11-27 | The source is the stage Colours of the studio, `validated-on: studio` | Its renders, chosen by vittorio on 2026-11-27 (`projects/studio/studio.object-model.md`, section 5, "1. Colori", on #1403, PR #1583). The studio builds it as `record-detail` with the list beside until this pattern, and adopts `current` and the address after it. |
| 2026-11-27 | The item is `mds-button current`, a link, in `mds-list marker="none"`, as it is | vittorio, option A of a rendered comparison with the avatar and the state of #1518: `current` is the mark Magma gives the view you are in (`app-shell`, the switcher of `mds-button`), and its Mistakes forbid one written by hand; `mds-tab direction="vertical"` takes only tab items (no group headings, no Add at its head), `mds-list-item` and `mds-tree-item` have no current state, and a new item would be a second way to mark the current one. The avatar, the swatch and the state at the end wait on #1518, widened. |
| 2026-11-27 | Narrow: the list folds into one button above the page, with no alternative open | vittorio, option A rendered beside B (the list and the item as two pages): one page at every width, one address, one h1; the choice of the studio on 2026-11-27 (`05-colori-stretta`). |
| 2026-11-27 | The threshold: 768 px of the element that holds the two, the container `3xl` | The studio (`src/tailwind.css` on #1403): the detail keeps the row of actions of its head (23.75rem) in its gutters (1.5rem each) beside the list (15rem), 41.75rem, rounded up to the next step of the scale. |
| 2026-11-27 | The address holds the item; each item is a link | vittorio; the rule of `record-detail` (`address-holds-record-and-tab`) and of `list-with-filters`: a reload, Back and a shared link find the same item. The studio keeps the family in memory and adopts it after this pattern. |
| 2026-11-27 | A change applies as it is made; an item saved with its own button is `record-detail` | vittorio; the studio, whose changes go to the draft of the preset; going from one item to the next, the point of the pattern, would otherwise ask to save at every step. |
| 2026-11-27 | The cases `beside` and `folded` as rendered | vittorio, "va bene" on their renders: Add at the head of the list, the groups as headings with the link to their page, the head of the item (its name, its menu, what it does, what it reaches closed), every field in line; the parts of the studio of 2026-11-27, with the words of a product. |
| 2026-11-27 | The focus stays on the item where the list is beside, and moves to the heading of the detail where it folds | The studio, which keeps it on the family; under the threshold the list closes under the focus, which needs a place. |
| 2026-11-27 | An empty list is the empty state of a first use in the place of the list and the detail | `empty-state`, `add-the-first`: one action that adds; a list with nothing in it has nothing to show beside. |
| 2026-12-02 | A layout, `kind: layout`, no more a pattern: the list, the detail and the form of each on a narrow window are regions | The epic #1487 (part 4, "list and detail, as a layout") and #1624: the arrangement of a whole view is a level of its own. The cases `beside` and `folded` become the situations of the same ids, with their previews; their parts become the regions `list` and `detail`, each with its narrow form; the rules of the domains the cases cited are cited by the layout. The other situations of the pattern (the roles, the recent conversations) stay among the examples of When to use it, the format giving a situation of a decided layout its own preview. |
| 2026-12-02 | Used by the layout `workspace`, whose list region it is | The narrow workspace the maintainer chose on 2026-12-02 ("B, scena agganciata"): the list of a workspace folds as this layout folds (`.claude/research/design-decisions-register.md`, line 20, in the main checkout). |
| 2026-12-11 | When the items have an overview, all of them at once, its link is the first entry of the list, and an address that names no item opens it (`address-holds-item`, `opens-first`) | Magma Studio, the views rebuilt by hand (vittorio, 2026-11-30): Colours opens on the whole palette, Themes on all the themes, then an item. Rendered beside the first item opened on arrival and chosen (vittorio, 2026-12-11). The overview stays an entry of the list, a link with its address and `current`, so the rule that an address naming no item opens the first entry holds as it was; a list whose items are not worth seeing together keeps its first item. Line 6 of the register of #1625. https://github.com/magma-design-system/magma/issues/1625 |
| 2026-12-11 | The item stays `mds-button href current`; a preview of what counts under its name and a warning at its end wait on the item of #1518 | The studio asked for the items of a list beside what is edited as `mds-entity`, the name, a preview of the colours and a warning (vittorio, 2026-11-30). Rendered beside the link: in `mds-entity` the current mark sits only on the small link at its end, not on the row, and only that link opens the item, against `current-marked` and `address-holds-item`. Kept the link, the two needs added to #1518, whose item takes `href` and `current` on the whole row (vittorio, 2026-12-11). Line 4 of the register of #1625. https://github.com/magma-design-system/magma/issues/1518#issuecomment-7615191683 |
| 2026-12-22 | The list takes its width from the role of `widths`, `w-side-column` (240 px), the width of the side column of `app-shell` | One role for the two columns, so a theme moves both; named after the region of `app-shell`. The maintainer's choices on #1719. https://github.com/magma-design-system/magma/issues/1719 |
