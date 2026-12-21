---
# A Magma building block: the format and the commands are in docs/PATTERNS.md, "A building block".
id: app-shell
kind: block
title: Application shell
group: navigation
layer: magma
status: decided
need: >-
  The person knows which application they are in, reaches each of its sections from any page,
  and sees who they are signed in as.
principle: One bar names the application; its sections are opened from it at every width, or, when they are many, from a column beside the page; each page lives in one main under it.
keywords: [application shell, app shell, application bar, top bar, navigation bar, main navigation, sections of the application, menu, hamburger, account menu, sign in, sign out, frame of the page, section menu, dropdown menu, submenu, pages of a section, side navigation, sidebar, side nav, navigation drawer, drawer, left column, groups of sections, back to the platform]
not-for:
  - need: the head of the content of a page, its title and its actions
    use: page-header
assumptions:
  - Each page of the application has an address; a section is one page, or a few pages of one subject that it opens from its menu.
  - The application knows who is signed in, or that nobody is.
high-stakes: false
components: [mds-header, mds-header-bar, mds-text, mds-button, mds-dropdown, mds-separator, mds-list, mds-list-item, mds-modal]
used-by: [list-with-filters, record-detail, empty-state, message-placement]
related: [page-header, list-with-filters, record-detail, empty-state, message-placement]
validated-on: []

variables:
  sections: { values: [few, many], means: "few: the sections of the application fit in the bar, five at most with short names; many: more than five, or names too long for the bar, which then live in a column beside the page (side-column)" }
  person: { values: [signed-in, guest], means: "signed-in: someone is signed in (a back office, always); guest: nobody is signed in yet (a public service before the sign-in)" }
  section-pages: { values: [one, several], means: "one: every section is one page, a link; several: one section or more hold several pages of one subject, which the section opens from a menu" }

regions:
  - { id: bar, required: true, what: "the bar of the application at the top of every page: it holds the product, the sections and the person, and the button of its menu", use: ["mds-header", "mds-header-bar"] }
  - { id: product, required: true, what: "the name of the application at the start of the bar, as text; a product may put its logo in its place (logo)", use: ["mds-text typography=h6 tag=p"] }
  - { id: sections, when: { sections: few }, what: "the sections of the application in the order of the work, each a link to its page or, with several pages, the button of its menu (section-menus), the current one marked with current, or current=section on a page inside it (a record of its list, a page of its menu); in the bar from the width of the desktop, in the menu under it", use: ["mds-button slot=nav href=<the page of the section> variant=dark tone=text current", "mds-button slot=nav href=<the page of the section> variant=dark tone=text"] }
  - { id: section-menus, when: { sections: few, section-pages: several }, what: "a section with several pages: in the bar, a button named after the section with an arrow at its end, which only opens the panel of its pages, right after it: the pages as links in the order of the work, the main page of the section first, the current one marked with current; the button of the section that holds the current page is marked with current=section", use: ["mds-button slot=nav icon=<an arrow down, mi/baseline/expand-more> icon-position=right variant=dark tone=text current=section", "mds-button slot=nav icon=<an arrow down, mi/baseline/expand-more> icon-position=right variant=dark tone=text", "mds-dropdown slot=nav role=group placement=bottom-start strategy=fixed", "mds-button href=<the page> variant=dark tone=text current", "mds-button href=<the page> variant=dark tone=text"] }
  - { id: person, when: { person: signed-in }, what: "the last element of the bar: a button named after the person signed in, which opens their menu: their name, Profilo, then Esci after a separator", use: ["mds-button slot=nav icon=<a person, mi/baseline/account-circle> variant=dark tone=text aria-label=<the account, named after the person>", "mds-dropdown placement=bottom-end strategy=fixed", "mds-text typography=detail tag=p", "mds-button href=<where it goes> icon=<what it does> variant=dark tone=text label=<Profilo or Esci>", "mds-separator"] }
  - { id: sign-in, when: { person: guest }, what: "the last element of the bar: Accedi, a link to the sign-in", use: ["mds-button slot=nav href=<the sign-in> variant=dark tone=outline"] }
  - { id: menu, when: { sections: few }, what: "the menu of the bar, opened by its button under the width of the desktop: the sections, the current one marked with current as in the bar, a section with several pages as a group of its pages under its name, a separator before and after it; then after a separator the name of the person, Profilo and Esci, or Accedi, which keeps its outline", use: ["mds-header", "mds-button href=<the page> variant=dark tone=text current", "mds-button href=<the page> variant=dark tone=text", "mds-button href=<the sign-in> variant=dark tone=outline", "mds-text typography=detail tag=p", "mds-separator"] }
  - { id: side-column, when: { sections: many }, what: "the sections in a column of 6000 at the start edge of the window under the bar, a navigation named after the sections, with a border at its end and its own scroll, the page beside it scrolling apart; the sections in the order of the work, in groups headed by their name when they have a subject in common or when a section holds several pages; each a link as wide as the column, the rows with no room between them, the current one marked with current and a border at its start; under the width of a tablet (768 px, where the list of list-and-detail folds too) the column folds into a drawer at the start of the window, opened by a button before the name of the application, which closes when a row is chosen, the current one included; the person stays in the bar at every width", use: ["mds-header menu=none nav=all", "mds-button type=button icon=<the menu, mi/baseline/menu> variant=dark tone=text aria-label=<what it opens, the sections>", "mds-text typography=part tag=h2", "mds-list marker=none", "mds-list-item", "mds-button href=<the page of the section> variant=dark tone=text current", "mds-button href=<the page of the section> variant=dark tone=text", "mds-modal position=left"] }
  - { id: platform, when: { sections: many }, what: "when the application lives inside a platform of applications: at the head of the side column, before the groups, a link out of the application to the platform, its arrow back before its name, a separator after it", use: ["mds-button href=<the platform> icon=<an arrow back, mi/baseline/arrow-back> variant=dark tone=text", "mds-separator"] }
  - { id: main, required: true, what: "the content of the page, under the bar: one main in the frame of the page, its header first (page-header), then its sections; with the side column, beside it, each scrolling on its own" }

always-true:
  - id: one-bar
    rule: "The application has one bar: mds-header with one mds-header-bar, first in the page; the page starts under it, with no room reserved by hand."
    checked-by: review
  - id: sections-are-links
    rule: "The sections are links to their pages (mds-button with href), the current one marked with current, or current=\"section\" on a page inside it; a section with several pages opens a menu of links instead (link-or-menu); never a button that runs a script to change page, never aria-current or a tone set by hand."
    checked-by: review
  - id: link-or-menu
    rule: "A section is a link to its page or the button of a menu of its pages, never both: the button only opens the menu and carries an arrow at its end (icon-position=\"right\"), and the main page of the section is the first entry of the menu."
    checked-by: review
  - id: current-in-menu
    rule: "The section that holds the current page is marked on its button with current=\"section\", and the page in its menu with current: the bar says where the person is with the menu closed."
    checked-by: review
  - id: menu-of-links
    rule: "The menu of a section is navigation, not a menu of actions: mds-dropdown with role=\"group\", right after the button of the section in the nav slot, its pages links in the order of Tab; never the default role=\"menu\", which belongs to the menu of the person."
    checked-by: review
  - id: every-width
    rule: "Every section and every page of a section is reached at every width: with few sections, in the bar from the width of the desktop and in the menu of the bar under it, the pages of a section under its name; with many, in the side column from the width of a tablet and in its drawer under it; never menu=\"none\" on a bar that holds sections."
    checked-by: review
  - id: person-named
    rule: "The button of the person is named after them (\"Account di Mario Rossi\") and their menu opens with their name: the person always sees who is signed in."
    checked-by: review
  - id: side-column
    rule: "With many sections, the sections live in one column at the start edge under the bar, a navigation named after them, scrolling apart from the page; under the width of a tablet in a drawer at the start, opened by a button before the name of the application; never in the menu of the bar, never in a column the page scrolls away."
    checked-by: review
  - id: current-row
    rule: "The current row of the side column is marked with current and a border at its start: the area of current alone is barely seen in the dark mode."
    checked-by: review
  - id: drawer-closes
    rule: "Choosing a row in the drawer of the side column closes it, the current one included: the person sees the page they chose, never the drawer still open over it."
    checked-by: review
  - id: one-main
    rule: "The content of a page is one main under the bar, in the frame of the page, its header first; the bar never holds the title or the actions of a page."
    checked-by: review
  - id: not-the-app-bar
    from: page-header
  - id: page
    from: widths
  - id: start-edge
    from: widths
  - id: band
    from: surfaces
  - id: between-sections
    from: rhythm

open-choices:
  - { id: logo, default: "the name of the application, as text", may: "put the logo of the product in its place, an mds-img with the name of the application as its alt" }
  - { id: few-in-column, default: "with few sections, the sections in the bar", may: "put them in the side column as with many sections (side-column), the same at every width of the product" }

situations:
  - { id: back-office, situation: "A back office with four sections, an operator signed in", sections: few, person: signed-in, section-pages: one }
  - { id: many-sections, situation: "An application with a dozen sections in three groups, an operator signed in", sections: many, person: signed-in, section-pages: one }
  - { id: public-service, situation: "A public service a citizen opens before signing in", sections: few, person: guest, section-pages: one }
  - { id: section-menus, situation: "A back office with four sections, two of them with several pages, an operator signed in", sections: few, person: signed-in, section-pages: several }
  - { id: platform-app, situation: "An application of a platform of applications, a dozen sections in three groups, an operator signed in", sections: many, person: signed-in, section-pages: one }
---

# Application shell

**One bar names the application; its sections are opened from it at every width, or, when they are many, from a column beside the page; each page lives in one main under it.**

## When to use it

Around every page of an application: the bar on top, with the name of the application, its
sections and the person signed in, and the main under it, where the page lays out its header
and its sections. It came out of the round of the building blocks (2026-11-03): every
whole-page preview of `list-with-filters`, `record-detail`, `empty-state` (`not-found`) and
`message-placement` (`app-failed`) wrote the bar and the frame by hand, each a little
differently, with the sections as buttons with no address, none of them marked as the current
one, and none reachable on a phone. Not the head of the content of a page, its title and its
actions (`page-header`), and not the views of a page: tabs are a section of their own, under
the header.

## What decides it

Three questions: whether the sections fit in the bar (then they stand in it on a wide screen and
in its menu on a narrow one; otherwise they live in a column beside the page, and in a drawer at
the start on a narrow screen), whether someone is signed in (then the bar ends with their
menu, otherwise with Accedi), and whether a section holds several pages of one subject (then
it opens them from a menu, and the menu of the bar lists them under its name; in the side
column it is a group, its pages under its name).

## Regions

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

| Variable | Values | Means |
| --- | --- | --- |
| `sections` | `few`, `many` | few: the sections of the application fit in the bar, five at most with short names; many: more than five, or names too long for the bar, which then live in a column beside the page (side-column) |
| `person` | `signed-in`, `guest` | signed-in: someone is signed in (a back office, always); guest: nobody is signed in yet (a public service before the sign-in) |
| `section-pages` | `one`, `several` | one: every section is one page, a link; several: one section or more hold several pages of one subject, which the section opens from a menu |

A region shows where its When holds, in this order: a required one always, the others when there is something to put in them.

| Region | When | Required | What | Use |
| --- | --- | --- | --- | --- |
| `bar` | any | yes | the bar of the application at the top of every page: it holds the product, the sections and the person, and the button of its menu | `mds-header`, `mds-header-bar` |
| `product` | any | yes | the name of the application at the start of the bar, as text; a product may put its logo in its place (logo) | `mds-text typography=h6 tag=p` |
| `sections` | sections: few |  | the sections of the application in the order of the work, each a link to its page or, with several pages, the button of its menu (section-menus), the current one marked with current, or current=section on a page inside it (a record of its list, a page of its menu); in the bar from the width of the desktop, in the menu under it | `mds-button slot=nav href=<the page of the section> variant=dark tone=text current`, `mds-button slot=nav href=<the page of the section> variant=dark tone=text` |
| `section-menus` | sections: few; section-pages: several |  | a section with several pages: in the bar, a button named after the section with an arrow at its end, which only opens the panel of its pages, right after it: the pages as links in the order of the work, the main page of the section first, the current one marked with current; the button of the section that holds the current page is marked with current=section | `mds-button slot=nav icon=<an arrow down, mi/baseline/expand-more> icon-position=right variant=dark tone=text current=section`, `mds-button slot=nav icon=<an arrow down, mi/baseline/expand-more> icon-position=right variant=dark tone=text`, `mds-dropdown slot=nav role=group placement=bottom-start strategy=fixed`, `mds-button href=<the page> variant=dark tone=text current`, `mds-button href=<the page> variant=dark tone=text` |
| `person` | person: signed-in |  | the last element of the bar: a button named after the person signed in, which opens their menu: their name, Profilo, then Esci after a separator | `mds-button slot=nav icon=<a person, mi/baseline/account-circle> variant=dark tone=text aria-label=<the account, named after the person>`, `mds-dropdown placement=bottom-end strategy=fixed`, `mds-text typography=detail tag=p`, `mds-button href=<where it goes> icon=<what it does> variant=dark tone=text label=<Profilo or Esci>`, `mds-separator` |
| `sign-in` | person: guest |  | the last element of the bar: Accedi, a link to the sign-in | `mds-button slot=nav href=<the sign-in> variant=dark tone=outline` |
| `menu` | sections: few |  | the menu of the bar, opened by its button under the width of the desktop: the sections, the current one marked with current as in the bar, a section with several pages as a group of its pages under its name, a separator before and after it; then after a separator the name of the person, Profilo and Esci, or Accedi, which keeps its outline | `mds-header`, `mds-button href=<the page> variant=dark tone=text current`, `mds-button href=<the page> variant=dark tone=text`, `mds-button href=<the sign-in> variant=dark tone=outline`, `mds-text typography=detail tag=p`, `mds-separator` |
| `side-column` | sections: many |  | the sections in a column of 6000 at the start edge of the window under the bar, a navigation named after the sections, with a border at its end and its own scroll, the page beside it scrolling apart; the sections in the order of the work, in groups headed by their name when they have a subject in common or when a section holds several pages; each a link as wide as the column, the rows with no room between them, the current one marked with current and a border at its start; under the width of a tablet (768 px, where the list of list-and-detail folds too) the column folds into a drawer at the start of the window, opened by a button before the name of the application, which closes when a row is chosen, the current one included; the person stays in the bar at every width | `mds-header menu=none nav=all`, `mds-button type=button icon=<the menu, mi/baseline/menu> variant=dark tone=text aria-label=<what it opens, the sections>`, `mds-text typography=part tag=h2`, `mds-list marker=none`, `mds-list-item`, `mds-button href=<the page of the section> variant=dark tone=text current`, `mds-button href=<the page of the section> variant=dark tone=text`, `mds-modal position=left` |
| `platform` | sections: many |  | when the application lives inside a platform of applications: at the head of the side column, before the groups, a link out of the application to the platform, its arrow back before its name, a separator after it | `mds-button href=<the platform> icon=<an arrow back, mi/baseline/arrow-back> variant=dark tone=text`, `mds-separator` |
| `main` | any | yes | the content of the page, under the bar: one main in the frame of the page, its header first (page-header), then its sections; with the side column, beside it, each scrolling on its own |  |

## Layout

- The bar is `mds-header` with one `mds-header-bar`, the first element of the page: a band that
  stays put at the top, in the flow, so the page starts under it (`surfaces/band`).
- In the bar: the name of the application at the start (the default slot of the bar), then in
  its `nav` slot the sections and, last, the button of the person or Accedi, with the gap the
  bar gives them.
- A section with several pages (`section-pages: several`) is an `mds-button` with no `href`,
  named after the section, `icon="mi/baseline/expand-more" icon-position="right"`, in the tone
  of the other sections; right after it in the `nav` slot, its `mds-dropdown` (`role="group"`,
  `placement="bottom-start"`, `strategy="fixed"`) opens under it: one column of links
  (`grid gap-inline`), as wide as the panel and aligned to the start (`w-full justify-start`),
  the main page of the section first, the current one marked. The bar mixes links and menus in
  the order of the work; the panel sits in the `nav` slot, so it goes with the sections under
  the width of a tablet, where the menu of the bar holds the pages.
- With few sections, `mds-header` keeps its defaults (`menu="mobile"`, `nav="desktop"`): from
  the width of a tablet (768 px) the sections and the person stand in the bar, and under 1024 px
  the button of the menu opens them too (Magma gaps). With many, the side column (below).
- The menu (`slot="menu"` of `mds-header`) is one column at its inset (`p-inset`): the sections
  as links as wide as the menu, aligned to the start, the current one marked, then an
  `mds-separator`, then the name of the person, Profilo and Esci, or Accedi; `gap-inline` (300)
  between the entries, as between the actions of a row, until the rhythm names a relation for
  a column of links. A section with several pages is a group in it (`grid gap-inline`,
  `role="group"`): its name first, `mds-text typography="detail"` in `text-fg-muted` as the
  name of the person, then its pages, the current one marked; an `mds-separator` before and
  after the group. A long menu scrolls inside its panel.
- With many sections (`sections: many`) the page is a frame as tall as the window: the bar on
  top, then the side column and the page beside it, each with its own scroll (`overflow-y-auto`),
  as the list of `list-and-detail` stands beside its detail; the bar never moves, so the column
  needs no height of the bar to stay under it, and the `auto-hide` and `appearance-set` of
  `mds-header`, which follow the scroll of the window, do nothing there. `mds-header menu="none"
  nav="all"`: the bar holds the name of the application and the person at every width, and
  under the width of a tablet (768 px) the button that opens the drawer, `mi/baseline/menu`,
  before the name.
- The side column is a `nav` named after the sections, `6000` (15rem) wide like the list of
  `list-and-detail`, with a border at its end (`border-border-muted`) and `py-inset` above and
  below; `gap-between-fields` between its groups. A group is its heading (`titles`, `part`)
  then its rows, an `mds-list marker="none"` with no room between its items; each row an
  `mds-button href` as wide as the column, square, its label at the start; the current one
  `current`, with a border at its start in the accent. The headings start on the edge of the
  labels. When the application lives inside a platform, the link out of it opens the column,
  before the groups, a separator under it.
- Under the width of a tablet (768 px, `tablet:`), where the list of `list-and-detail` folds
  too, the column folds into a drawer: an `mds-modal position="left"` holding the same groups
  and rows, opened by the button of the bar; choosing a row closes it, the current one
  included. On a tablet the page keeps 528 px beside the column.
- The main is `page-frame` (`widths/page`): the column the bar gives its own content, with
  `gap-between-sections` between its sections and as its padding at the top and the bottom
  (`py-between-sections`, `rhythm/between-sections`); its first section is the header of the
  page (`page-header`). Everything in it starts at the start edge of the frame, on the edge of
  the name of the application (`widths/start-edge`).

## Always true

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

These hold in every product: a product layer cannot change them.

| Id | Rule | Checked by |
| --- | --- | --- |
| `one-bar` | The application has one bar: mds-header with one mds-header-bar, first in the page; the page starts under it, with no room reserved by hand. | review |
| `sections-are-links` | The sections are links to their pages (mds-button with href), the current one marked with current, or current="section" on a page inside it; a section with several pages opens a menu of links instead (link-or-menu); never a button that runs a script to change page, never aria-current or a tone set by hand. | review |
| `link-or-menu` | A section is a link to its page or the button of a menu of its pages, never both: the button only opens the menu and carries an arrow at its end (icon-position="right"), and the main page of the section is the first entry of the menu. | review |
| `current-in-menu` | The section that holds the current page is marked on its button with current="section", and the page in its menu with current: the bar says where the person is with the menu closed. | review |
| `menu-of-links` | The menu of a section is navigation, not a menu of actions: mds-dropdown with role="group", right after the button of the section in the nav slot, its pages links in the order of Tab; never the default role="menu", which belongs to the menu of the person. | review |
| `every-width` | Every section and every page of a section is reached at every width: with few sections, in the bar from the width of the desktop and in the menu of the bar under it, the pages of a section under its name; with many, in the side column from the width of a tablet and in its drawer under it; never menu="none" on a bar that holds sections. | review |
| `person-named` | The button of the person is named after them ("Account di Mario Rossi") and their menu opens with their name: the person always sees who is signed in. | review |
| `side-column` | With many sections, the sections live in one column at the start edge under the bar, a navigation named after them, scrolling apart from the page; under the width of a tablet in a drawer at the start, opened by a button before the name of the application; never in the menu of the bar, never in a column the page scrolls away. | review |
| `current-row` | The current row of the side column is marked with current and a border at its start: the area of current alone is barely seen in the dark mode. | review |
| `drawer-closes` | Choosing a row in the drawer of the side column closes it, the current one included: the person sees the page they chose, never the drawer still open over it. | review |
| `one-main` | The content of a page is one main under the bar, in the frame of the page, its header first; the bar never holds the title or the actions of a page. | review |
| `not-the-app-bar` | The page header is the head of the main content, under the bar of the application; the navigation of the application is never in it. (from `page-header`) | review |
| `page` | `page-frame` on the page: at most 1280 px, centred in the window, a gutter of `600` outside it, the column the bar gives its own content; everything inside starts at the start edge of the frame, and a table or a list takes the whole frame (from `widths`) |  |
| `start-edge` | Capped content (text, forms) stands at the start edge of its frame, never centred inside it: the title, the text, the form and the table of a page start on the edge of the content of the bar. (from `widths`) | review |
| `band` | a band, a strip of surface as wide as the page, drawn by the component that stays put, which keeps its room: the bar of the application (mds-header-bar in mds-header, `surface-raised`, `shadow-md-sharp`, in the flow at the top and sticky, so the page starts under it), the actions of an edit (mds-status-bar, `surface-overlay`, `shadow-md`, its room kept at the end of the page); never the header of the page (`section`) made sticky (from `surfaces`) |  |
| `between-sections` | `gap-between-sections` (1600) between two sections of a page, each with its title (from `rhythm`) |  |

## Open choices

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

The default decides these; a product layer may narrow them.

| Id | Default | A product may |
| --- | --- | --- |
| `logo` | the name of the application, as text | put the logo of the product in its place, an mds-img with the name of the application as its alt |
| `few-in-column` | with few sections, the sections in the bar | put them in the side column as with many sections (side-column), the same at every width of the product |

## Situations

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

Situations every application has, each with the regions it shows: they give the examples, the texts and the keywords. The situations of a product's own domain go in its layer.

| Id | Situation | Regions |
| --- | --- | --- |
| `back-office` | A back office with four sections, an operator signed in | `bar`, `product`, `sections`, `person`, `menu`, `main` |
| `many-sections` | An application with a dozen sections in three groups, an operator signed in | `bar`, `product`, `person`, `side-column`, `platform`, `main` |
| `public-service` | A public service a citizen opens before signing in | `bar`, `product`, `sections`, `sign-in`, `menu`, `main` |
| `section-menus` | A back office with four sections, two of them with several pages, an operator signed in | `bar`, `product`, `sections`, `section-menus`, `person`, `menu`, `main` |
| `platform-app` | An application of a platform of applications, a dozen sections in three groups, an operator signed in | `bar`, `product`, `person`, `side-column`, `platform`, `main` |

## Accessibility

- `mds-header-bar` draws the `nav` landmark around its `nav` slot; the content of the page is
  the one `main` landmark.
- The current section is `current` on its `mds-button`, which writes `aria-current="page"` and
  keeps the role of link on its host: on the page of the section it does nothing when clicked,
  but stays in the Tab order, so the keyboard reaches where it is. On a page inside the section,
  a record of its list, it is `current="section"`: `aria-current="true"`, and still a link back
  to the list. Its look is not only a colour: the label is bold.
- The button of the person has an `aria-label` that names them, and opens its menu with
  `mds-dropdown`, a `menu` by default: the arrows walk its entries, Esc closes it and gives the
  focus back to the button.
- The menu of a section is the disclosure navigation of the WAI-ARIA APG (a button that shows a
  list of links), not a `menu`, whose arrows and `menuitem` entries are for actions: with
  `role="group"`, `mds-dropdown` leaves the pages their role of link and writes `aria-expanded`
  and `aria-controls` on the button of the section, which names the panel (`aria-labelledby`).
  Enter opens the panel and leaves the focus on the button, Tab walks the pages, since the panel
  comes right after the button, and Esc closes it and gives the focus back to the button.
- The button of the section that holds the current page is `current="section"`, which writes
  `aria-current="true"`, not `"page"`: it is not the page, and it still opens its menu. The page
  in its menu is `current`, `aria-current="page"`, and does nothing when clicked.
- In the menu of the bar, a section with several pages is a `role="group"` named by its name
  (`aria-labelledby`).
- The menu of the bar opens in the `mds-modal` of `mds-header`, whose button Magma names
  ("Apri il menu" in Italian).
- The side column is a `nav` landmark named after the sections (`aria-label="Sezioni"`), apart
  from the `nav` of the bar; each group is a list named by its heading (`aria-labelledby`). The
  current row is `current`, `aria-current="page"`, and its mark is not only a colour: the label
  is bold and a border stands at its start.
- The drawer is a dialog (`mds-modal`): its button is named after what it opens ("Apri le
  sezioni"), the focus goes into it on opening and back to the button on closing; Esc, the
  scrim and its close button close it, and so does choosing a row.

## Content

- The name of the application is what the people who use it call it ("Servizi demografici"),
  not the name of the company or of the product line.
- A section is the plural of what it holds ("Pratiche", "Contatti", "Scadenze"), in the order of
  the work, the most used first.
- A section with several pages is named after their subject ("Anagrafe", "Stato civile"), each
  page after what it holds ("Residenti", "Famiglie", "Cambi di residenza"), the main one first.
- The menu of the person: their name and surname, then "Profilo", then "Esci" after the
  separator. Nobody signed in: "Accedi".
- The groups of the side column are named after their subject ("Sportello", "Registri"), or
  after the section whose pages they hold.
- The link out of the application names where it goes: "Torna a" and the name of the platform,
  or "Torna alla piattaforma".

## Magma gaps

- No component for the side column: its previews draw it with a prototype
  (`data-prototype="mds-side-nav"`, #1721), so a product writes the column, its groups, the
  border at the start of the current row, the drawer and its closing on a row by hand; the width
  of the column is a step of the spacing until its token (#1719).
- No link that skips the bar to the content: a screen reader jumps to the `main` landmark, a
  keyboard passes the sections first.
- The two breakpoints of `mds-header` do not meet: `nav="desktop"` shows the sections from
  768 px, `menu="mobile"` hides the button of the menu only from 1024 px, so between them the
  bar shows both; at 768 px five sections wrap the name of the application on two lines.
- `mds-dropdown` gives `role="menuitem"` to every child, the name of the person and the
  separator too, so the arrows stop on them, while its `mds-button href` entries keep
  `role="link"` and `tabindex="0"`, in the Tab order of a `menu`.
- `mds-dropdown` leaves a panel that is not a `menu` open when the focus leaves it by Tab: the
  menu of a section closes with Esc, a click outside it or the opening of another menu of the
  bar, so a keyboard can pass the next sections with the panel still open.

## Decisions

| Date | Decision | Why |
| --- | --- | --- |
| 2026-11-03 | The application shell is a block: the bar and the frame of the page come back in `list-with-filters`, `record-detail`, `empty-state` and `message-placement` | The round of the building blocks: every whole-page preview wrote them by hand, each a little differently; the docs site already names the app shell among the building blocks (`plan/DIRECTION.md`, Patterns section, Navigation). |
| 2026-11-03 | The sections are links with the current one marked, and they reach a phone through the menu of the bar | The previews had buttons with no address, no current section and `menu="none"`, which hides every section under the width of the desktop (`nav="desktop"` is the default of `mds-header`). |
| 2026-11-03 | The current section is `variant="dark" tone="weak"`, the others `tone="text"`, in the bar and in the menu | A filled shape, not only a colour: `primary text` (B) changed only the ink, and in the dark mode the accent is near the other sections (1.22:1), so the current one could not be seen. Neither reaches 3:1 against the bar: a Magma gap. The maintainer's choice A in the review of round 3. |
| 2026-11-05 | The current section is `current` on its `mds-button` (`current="section"` on a page inside it), which replaces `tone="weak"` and `aria-current` written by hand | The Magma gap closed by #1264: one look for every product, an area that weighs less than the hover of the tone (for `tone="text"` the wash of its hover, `wash-soft` on the bar) and a bold label, which marks the state where the area stays under 3:1. The section of the page on screen does nothing when clicked, so it never reloads the page; on a record it stays a link back to the list. The maintainer's choices on live renders. |
| 2026-11-05 | A section with several pages opens them from a menu (`section-pages: several`): a button with an arrow at its end that only opens it, an `mds-dropdown role="group"` right after it, the section marked on its button with `current="section"` and the page in the menu with `current`; the menu of the bar holds every page under the name of its section; a section is a link or a menu, never both | The studio of Magma (#695, PR #1255) is the first application whose sections hold several pages. The maintainer chose from live renders of one back office: every page under its section in the menu of the bar (A), one tap away, over sections that open inside the menu with `mds-details` (B, two taps); a section that only opens its menu, its main page first (A), over a link with an arrow beside it (B: two small targets side by side, and `mds-button-dropdown`, the split button of Magma, has no `tone="text"`). `role="group"` and not `menu`: the menu of a section is the navigation of a site, which the WAI-ARIA APG writes as a disclosure of links (Disclosure Navigation Menu); Enter, Tab and Esc verified on Magma 2.11.0. |
| 2026-11-13 | Each region names in its use every part the previews of its situations show, the texts of the application as placeholders, the stage of the previews marked `data-stage` | The `use` of the regions named part of what their previews show: the agents of the products composed the rest by hand. https://github.com/magma-design-system/magma/issues/1396 |
| 2026-11-13 | A required region `bar` first: `mds-header` with its `mds-header-bar`, which holds the product, the sections and the person | The bar is a part of every page with a role of its own, and no region named the component that holds the others; the parts of a situation are held to its regions (#1396). https://github.com/magma-design-system/magma/issues/1396 |
| 2026-12-21 | With many sections (`sections: many`) the sections live in a column beside the page (`side-column`) instead of the menu of the bar; with few, a product may put them there too (`few-in-column`) | The gap "No side navigation": with more than five sections every change of page was two clicks away, and every product composed its own column (#1665, ThunderDome); Maggioli Space puts its sections in a side column. The maintainer's choices on #1718: the case is Magma's, for every product; the column is the rule with many sections and a choice with few. https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-21 | The page with the side column is a frame: the bar stays, the column and the page scroll each on its own | As the list of `list-and-detail`: the column never needs the height of the bar, which `auto-hide` would change under it. Chosen over the window scrolling with the column sticky under the bar, which needed the height of `mds-header` exposed (#1720, closed as not needed). https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-21 | The column is `6000` wide, its rows as wide as it with no room between them, the current one `current` with a border at its start | Chosen on renders in both modes over the list of `list-and-detail` as it is (the area of `current` barely seen in the dark mode, twelve sections out of view), the same with close rows, and the column of ThunderDome (300 px, a divider under every row). The width is the one of the list of `list-and-detail`, so one token can serve both (#1719). https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-21 | Under the width of a tablet (768 px) the column folds into a drawer at the start, opened by a button before the name of the application; choosing a row closes it, the current one included | Chosen on renders at 390 px over the menu of the bar at the end: the drawer opens on the side of the column, as the navigation drawers of design systems do, and the person stays in the bar. The current row closing it is what the person who chose it expects (#1665). 768 px over 1024 px: the width where the list of `list-and-detail` folds, the menu of the bar and its breakpoint being out of the side column; the images of the previews, at 960 px, show the column. https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-21 | A link out of the application, to its platform, at the head of the side column (`platform`) | Asked by #1665 for the applications of a platform (Maggioli Space); chosen on renders as a region of the block rather than left to each product. https://github.com/magma-design-system/magma/issues/1718 |
