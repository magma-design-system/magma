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
principle: The application is named once, in its bar or at the head of its side column; its sections are reached from there at every width; each page lives in one main under the bar.
keywords: [application shell, app shell, application bar, top bar, navigation bar, main navigation, sections of the application, menu, hamburger, account menu, sign in, sign out, frame of the page, section menu, dropdown menu, submenu, pages of a section, side navigation, sidebar, side nav, navigation drawer, drawer, left column, groups of sections, back to the platform, collapsible sidebar, mini sidebar, navigation rail, rail, areas of the application, count on a row, badge, footer of the sidebar]
not-for:
  - need: the head of the content of a page, its title and its actions
    use: page-header
assumptions:
  - Each page of the application has an address; a section is one page, or a few pages of one subject that it opens from its menu.
  - The application knows who is signed in, or that nobody is.
high-stakes: false
components: [mds-header, mds-header-bar, mds-text, mds-button, mds-dropdown, mds-separator, mds-side-nav, mds-side-nav-group, mds-side-nav-item, mds-list, mds-list-item, mds-modal, mds-tooltip]
used-by: [list-with-filters, record-detail, empty-state, message-placement]
related: [page-header, list-with-filters, record-detail, empty-state, message-placement]
validated-on: []

variables:
  sections: { values: [few, many], means: "few: the sections of the application fit in the bar, five at most with short names; many: more than five, or names too long for the bar, which then live in a column beside the page (side-column)" }
  person: { values: [signed-in, guest], means: "signed-in: someone is signed in (a back office, always); guest: nobody is signed in yet (a public service before the sign-in)" }
  section-pages: { values: [one, several], means: "the levels of the navigation. one: every section is one page, a link; several: one section or more hold several pages of one subject, a second level, which the section opens from a menu in the bar, or beneath it or from a rail in the side column (pages-per-section)" }
  pages-per-section: { values: [few, many], means: "with the side column and a second level: few: a section holds a few pages, which open beneath it in the column; many: the application has areas, each with many pages, which a rail of the areas and the column of the pages of the area chosen hold (area-rail)" }
  width: { values: [fixed, collapsible], means: "the side column. fixed: it keeps its width; collapsible: the person narrows it to its icons and widens it again, for an application open all day beside a wide page" }

regions:
  - { id: bar, required: true, what: "the bar of the application at the top of every page: it holds the product, the sections and the person, and the button of its menu; with the side column it stands over the page beside the column and holds the person, and under the width of a tablet the button of the drawer and the product", use: ["mds-header", "mds-header-bar"] }
  - { id: product, required: true, what: "the name of the application, as text: at the start of the bar; with the side column, at the head of the column, as tall as the bar, and in the bar under the width of a tablet; a product may put its logo in its place (logo)", use: ["mds-text typography=h6 tag=p"] }
  - { id: sections, when: { sections: few }, what: "the sections of the application in the order of the work, each a link to its page or, with several pages, the button of its menu (section-menus), the current one marked with current, or current=section on a page inside it (a record of its list, a page of its menu); in the bar from the width of the desktop, in the menu under it", use: ["mds-button slot=nav href=<the page of the section> variant=dark tone=text current", "mds-button slot=nav href=<the page of the section> variant=dark tone=text"] }
  - { id: section-menus, when: { sections: few, section-pages: several }, what: "a section with several pages: in the bar, a button named after the section with an arrow at its end, which only opens the panel of its pages, right after it: the pages as links in the order of the work, the main page of the section first, the current one marked with current; the button of the section that holds the current page is marked with current=section", use: ["mds-button slot=nav icon=<an arrow down, mi/baseline/expand-more> icon-position=right variant=dark tone=text current=section", "mds-button slot=nav icon=<an arrow down, mi/baseline/expand-more> icon-position=right variant=dark tone=text", "mds-dropdown slot=nav role=group placement=bottom-start strategy=fixed", "mds-button href=<the page> variant=dark tone=text current", "mds-button href=<the page> variant=dark tone=text"] }
  - { id: person, when: { person: signed-in }, what: "the last element of the bar: a button named after the person signed in, which opens their menu: their name, Profilo, then Esci after a separator", use: ["mds-button slot=nav icon=<a person, mi/baseline/account-circle> variant=dark tone=text aria-label=<the account, named after the person>", "mds-dropdown placement=bottom-end strategy=fixed", "mds-text typography=detail tag=p", "mds-button href=<where it goes> icon=<what it does> variant=dark tone=text label=<Profilo or Esci>", "mds-separator"] }
  - { id: sign-in, when: { person: guest }, what: "the last element of the bar: Accedi, a link to the sign-in", use: ["mds-button slot=nav href=<the sign-in> variant=dark tone=outline"] }
  - { id: menu, when: { sections: few }, what: "the menu of the bar, opened by its button under the width of the desktop: the sections, the current one marked with current as in the bar, a section with several pages as a group of its pages under its name, a separator before and after it; then after a separator the name of the person, Profilo and Esci, or Accedi, which keeps its outline", use: ["mds-header", "mds-button href=<the page> variant=dark tone=text current", "mds-button href=<the page> variant=dark tone=text", "mds-button href=<the sign-in> variant=dark tone=outline", "mds-text typography=detail tag=p", "mds-separator"] }
  - { id: area-rail, when: { sections: many, section-pages: several, pages-per-section: many }, what: "a rail of 1600 at the start edge of the window, before the side column, as tall as the window: its head as tall as the bar, then the areas of the application as their icons, each a link to the main page of its area named by its tooltip, the area of the page on screen current=section; the side column beside it holds the pages of the area chosen under its name", use: ["mds-button href=<the main page of the area> icon=<what the area holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> variant=dark tone=text current=section", "mds-button href=<the main page of the area> icon=<what the area holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> variant=dark tone=text", "mds-tooltip target=<the area it names> relation=label placement=right disable-auto-placement", "mds-text typography=part tag=h2", "mds-list marker=none", "mds-list-item", "mds-button href=<the page of the area> variant=primary tone=text current", "mds-button href=<the page of the area> variant=dark tone=text", "mds-modal position=left"] }
  - { id: side-column, when: { sections: many }, what: "the sections in a column of w-side-column (240 px) at the start edge of the window, as tall as it, the bar over the page beside it: a navigation named after the sections, with a border at its end and its own scroll; its head, as tall as the bar, holds the product; the sections in the order of the work, in groups headed by their name when they have a subject in common; each a link as wide as the column inside its inline inset, rounded, its icon before its label, outline and filled when current (icon-current), on every row or on none (row-icons); the current one current in the accent (variant=primary); with areas (area-rail), the name of the area chosen then its pages; under the width of a tablet (768 px, where the list of list-and-detail folds too) the column folds into a drawer at the start of the window, always wide, opened by a button before the product in the bar, which closes when a row is chosen, the current one included; the person stays in the bar at every width", use: ["mds-side-nav", "mds-text slot=head typography=h6 tag=p", "mds-side-nav-group label=<the subject its sections have in common>", "mds-side-nav-item href=<the page on screen> label=<the name of the section or of the page> current", "mds-side-nav-item href=<the page of the section> icon=<what the section holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> label=<the name of the section>", "mds-header menu=none nav=all", "mds-button type=button icon=<the menu, mi/baseline/menu> variant=dark tone=text aria-label=<what it opens, the sections>"] }
  - { id: pages-beneath, when: { sections: many, section-pages: several, pages-per-section: few }, what: "a section with a few pages in the side column: a button named after the section, with its icon and an arrow at its end, that opens and closes its pages beneath it (aria-expanded), never a link; its pages indented on a line at its start, links with no icon, the current one current in the accent; open when it holds the page on screen, and then current=section in the tone of the other rows; in the narrow column (collapsible) its icon opens its pages in a menu beside it, headed by the name of the section", use: ["mds-side-nav-item icon=<what the section holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> label=<the name of the section> current=section", "mds-side-nav-item icon=<what the section holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> label=<the name of the section>", "mds-side-nav-item href=<the page> label=<the name of the page> current", "mds-side-nav-item href=<the page> label=<the name of the page>"] }
  - { id: row-counts, when: { sections: many }, what: "a count at the end of a row whose section holds items that wait for the person (to sign, to check), never a total: a neutral badge, the number in the name of the link too; in the narrow column a dot on the icon, the number in its tooltip", use: ["mds-side-nav-item count=<how many wait> count-label=<what waits for the person>"] }
  - { id: collapse, when: { sections: many, width: collapsible }, what: "the button at the head of the side column, after the product, that narrows the column to its icons (1700, as wide as the bar is tall) and widens it again, named by its tooltip; narrow, the product leaves the head and the button takes its place, every row is its icon named by its tooltip, the headings of the groups stay for a screen reader only and a separator stands between the groups; with areas, narrowing closes the column of the pages and leaves the rail; the choice of the person is kept from page to page and visit to visit; the drawer under the width of a tablet is always wide", use: ["mds-side-nav collapsible"] }
  - { id: column-foot, when: { sections: many }, what: "the foot of the side column, pinned under the sections that scroll, a border above it: a few sections used seldom (the settings of the application, the help), rows as the others; never actions (Esci, the mode, a theme), which stay in the menu of the person", use: ["mds-side-nav-group slot=foot", "mds-side-nav-item href=<the page> icon=<what the section holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> label=<the name of the section>"] }
  - { id: platform, when: { sections: many }, what: "when the application lives inside a platform of applications: in the side column, under its head and before the groups, a link out of the application to the platform, its arrow back before its name, a separator after it", use: ["mds-side-nav-item slot=platform href=<the platform> icon=<an arrow back, mi/baseline/arrow-back> label=<where it goes, Torna a and the name of the platform>"] }
  - { id: main, required: true, what: "the content of the page, under the bar: one main in the frame of the page, its header first (page-header), then its sections; with the side column, beside it, each scrolling on its own" }

always-true:
  - id: one-bar
    rule: "The application has one bar: mds-header with one mds-header-bar, first in the page, or first in the page beside the side column; the page starts under it, with no room reserved by hand."
    checked-by: review
  - id: sections-are-links
    rule: "The sections are links to their pages (mds-button with href), the current one marked with current, or current=\"section\" on a page inside it; a section with several pages opens them instead (link-or-menu); never a button that runs a script to change page, never aria-current, a tone or a border set by hand to mark the current one (the side column marks its current row with the accent, current-row)."
    checked-by: review
  - id: link-or-menu
    rule: "A section is a link to its page or the button that opens its pages, never both: the button only opens them and carries an arrow at its end (icon-position=\"right\" in the bar, after its label in the side column), and the main page of the section is the first of its pages."
    checked-by: review
  - id: current-in-menu
    rule: "The section or the area that holds the current page is marked with current=\"section\" (its button in the bar, the section of the side column, the area of the rail), and the page with current: the navigation says where the person is with the pages of the section out of view."
    checked-by: review
  - id: menu-of-links
    rule: "The menu of a section, in the bar or beside its icon in the narrow side column, is navigation, not a menu of actions: mds-dropdown with role=\"group\", right after the button of the section, its pages links in the order of Tab; never the default role=\"menu\", which belongs to the menu of the person."
    checked-by: review
  - id: every-width
    rule: "Every section and every page of a section is reached at every width: with few sections, in the bar from the width of the desktop and in the menu of the bar under it, the pages of a section under its name; with many, in the side column from the width of a tablet and in its drawer under it, always wide; never menu=\"none\" on a bar that holds sections."
    checked-by: review
  - id: person-named
    rule: "The button of the person is named after them (\"Account di Mario Rossi\") and their menu opens with their name: the person always sees who is signed in."
    checked-by: review
  - id: side-column
    rule: "With many sections, the sections live in one column at the start edge of the window, as tall as it, the product at its head and the bar over the page beside it: a navigation named after them, scrolling apart from the page; under the width of a tablet in a drawer at the start, opened by a button before the product in the bar; never in the menu of the bar, never in a column the page scrolls away."
    checked-by: review
  - id: current-row
    rule: "The current row of the side column is current in the accent (variant=\"primary\"): a tinted area, an accent label and its icon filled (icon-current), seen in both modes; the rows are inset and rounded, never a border at their start; the section or the area that holds it is current=\"section\" in the tone of the other rows."
    checked-by: review
  - id: icons-every-row
    rule: "In a collapsible side column every row has its icon, outline and filled when current, since the narrow column shows nothing else; in a fixed one every row has its icon or none does (row-icons), never some."
    checked-by: review
  - id: row-counts
    rule: "A count stands at the end of a row only when items of the section wait for the person, never a total: neutral (mds-badge variant=\"dark\" tone=\"weak\"), the number in the name of the link too; in the narrow column a dot on the icon, the number in its tooltip."
    checked-by: review
  - id: foot-of-links
    rule: "The foot of the side column holds links only, to the sections used seldom; the actions (Esci, the mode, a theme) and the account stay in the menu of the person."
    checked-by: review
  - id: collapsible
    rule: "A collapsible side column narrows and widens by one button at its head, with aria-expanded and named by its tooltip; narrow, every row is its icon, named by its tooltip (relation=\"label\"), and a section with pages opens them in a menu beside it; the choice of the person is kept between pages and visits; the drawer under the width of a tablet is always wide."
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
  - { id: logo, default: "the name of the application, as text", may: "put the logo of the product in its place, an mds-img with the name of the application as its alt; in the narrow side column the logo stays at the head, the button to widen it under it" }
  - { id: few-in-column, default: "with few sections, the sections in the bar", may: "put them in the side column as with many sections (side-column), the same at every width of the product" }
  - { id: row-icons, default: "an icon on every row of the side column, outline and filled when current", may: "leave the icons out of every row of a fixed side column (width: fixed), where the sections have no icon that reads at a glance" }

situations:
  - { id: back-office, situation: "A back office with four sections, an operator signed in", sections: few, person: signed-in, section-pages: one, pages-per-section: few, width: fixed }
  - { id: many-sections, situation: "An application with a dozen sections in three groups, two with items waiting, a foot with the settings and the help, an operator signed in", sections: many, person: signed-in, section-pages: one, pages-per-section: few, width: fixed }
  - { id: public-service, situation: "A public service a citizen opens before signing in", sections: few, person: guest, section-pages: one, pages-per-section: few, width: fixed }
  - { id: section-menus, situation: "A back office with four sections, two of them with several pages, an operator signed in", sections: few, person: signed-in, section-pages: several, pages-per-section: few, width: fixed }
  - { id: platform-app, situation: "An application of a platform of applications, a dozen sections in three groups, two with items waiting, an operator signed in", sections: many, person: signed-in, section-pages: one, pages-per-section: few, width: fixed }
  - { id: pages-beneath, situation: "An application with eight sections, two with items waiting, three of them with a few pages each, an operator signed in", sections: many, person: signed-in, section-pages: several, pages-per-section: few, width: fixed }
  - { id: areas, situation: "A suite of five areas, each with many pages, an operator signed in", sections: many, person: signed-in, section-pages: several, pages-per-section: many, width: fixed }
  - { id: collapsible, situation: "An application open all day, a dozen sections in three groups, an operator who narrows the column to give the page more room", sections: many, person: signed-in, section-pages: one, pages-per-section: few, width: collapsible }
  - { id: collapsible-pages, situation: "An application open all day, eight sections, two with items waiting, three with a few pages, the column narrowed and a section opened from its icon", sections: many, person: signed-in, section-pages: several, pages-per-section: few, width: collapsible }
---

# Application shell

**The application is named once, in its bar or at the head of its side column; its sections are reached from there at every width; each page lives in one main under the bar.**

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

Five questions. Whether the sections fit in the bar: then they stand in it on a wide screen and in
its menu on a narrow one; otherwise they live in a column beside the page, the name of the
application at its head, and in a drawer at the start on a narrow screen. Whether someone is
signed in: then the bar ends with their menu, otherwise with Accedi. Whether a section holds
several pages of one subject, a second level: in the bar it opens them from a menu, and the menu
of the bar lists them under its name. In the side column, how many pages a section holds: a few
open beneath it; an application of areas, each with many pages, puts the areas in a rail and the
pages of the area chosen in the column beside it. And whether the side column is collapsible:
then the person narrows it to its icons and widens it again.

## Regions

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

| Variable | Values | Means |
| --- | --- | --- |
| `sections` | `few`, `many` | few: the sections of the application fit in the bar, five at most with short names; many: more than five, or names too long for the bar, which then live in a column beside the page (side-column) |
| `person` | `signed-in`, `guest` | signed-in: someone is signed in (a back office, always); guest: nobody is signed in yet (a public service before the sign-in) |
| `section-pages` | `one`, `several` | the levels of the navigation. one: every section is one page, a link; several: one section or more hold several pages of one subject, a second level, which the section opens from a menu in the bar, or beneath it or from a rail in the side column (pages-per-section) |
| `pages-per-section` | `few`, `many` | with the side column and a second level: few: a section holds a few pages, which open beneath it in the column; many: the application has areas, each with many pages, which a rail of the areas and the column of the pages of the area chosen hold (area-rail) |
| `width` | `fixed`, `collapsible` | the side column. fixed: it keeps its width; collapsible: the person narrows it to its icons and widens it again, for an application open all day beside a wide page |

A region shows where its When holds, in this order: a required one always, the others when there is something to put in them.

| Region | When | Required | What | Use |
| --- | --- | --- | --- | --- |
| `bar` | any | yes | the bar of the application at the top of every page: it holds the product, the sections and the person, and the button of its menu; with the side column it stands over the page beside the column and holds the person, and under the width of a tablet the button of the drawer and the product | `mds-header`, `mds-header-bar` |
| `product` | any | yes | the name of the application, as text: at the start of the bar; with the side column, at the head of the column, as tall as the bar, and in the bar under the width of a tablet; a product may put its logo in its place (logo) | `mds-text typography=h6 tag=p` |
| `sections` | sections: few |  | the sections of the application in the order of the work, each a link to its page or, with several pages, the button of its menu (section-menus), the current one marked with current, or current=section on a page inside it (a record of its list, a page of its menu); in the bar from the width of the desktop, in the menu under it | `mds-button slot=nav href=<the page of the section> variant=dark tone=text current`, `mds-button slot=nav href=<the page of the section> variant=dark tone=text` |
| `section-menus` | sections: few; section-pages: several |  | a section with several pages: in the bar, a button named after the section with an arrow at its end, which only opens the panel of its pages, right after it: the pages as links in the order of the work, the main page of the section first, the current one marked with current; the button of the section that holds the current page is marked with current=section | `mds-button slot=nav icon=<an arrow down, mi/baseline/expand-more> icon-position=right variant=dark tone=text current=section`, `mds-button slot=nav icon=<an arrow down, mi/baseline/expand-more> icon-position=right variant=dark tone=text`, `mds-dropdown slot=nav role=group placement=bottom-start strategy=fixed`, `mds-button href=<the page> variant=dark tone=text current`, `mds-button href=<the page> variant=dark tone=text` |
| `person` | person: signed-in |  | the last element of the bar: a button named after the person signed in, which opens their menu: their name, Profilo, then Esci after a separator | `mds-button slot=nav icon=<a person, mi/baseline/account-circle> variant=dark tone=text aria-label=<the account, named after the person>`, `mds-dropdown placement=bottom-end strategy=fixed`, `mds-text typography=detail tag=p`, `mds-button href=<where it goes> icon=<what it does> variant=dark tone=text label=<Profilo or Esci>`, `mds-separator` |
| `sign-in` | person: guest |  | the last element of the bar: Accedi, a link to the sign-in | `mds-button slot=nav href=<the sign-in> variant=dark tone=outline` |
| `menu` | sections: few |  | the menu of the bar, opened by its button under the width of the desktop: the sections, the current one marked with current as in the bar, a section with several pages as a group of its pages under its name, a separator before and after it; then after a separator the name of the person, Profilo and Esci, or Accedi, which keeps its outline | `mds-header`, `mds-button href=<the page> variant=dark tone=text current`, `mds-button href=<the page> variant=dark tone=text`, `mds-button href=<the sign-in> variant=dark tone=outline`, `mds-text typography=detail tag=p`, `mds-separator` |
| `area-rail` | sections: many; section-pages: several; pages-per-section: many |  | a rail of 1600 at the start edge of the window, before the side column, as tall as the window: its head as tall as the bar, then the areas of the application as their icons, each a link to the main page of its area named by its tooltip, the area of the page on screen current=section; the side column beside it holds the pages of the area chosen under its name | `mds-button href=<the main page of the area> icon=<what the area holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> variant=dark tone=text current=section`, `mds-button href=<the main page of the area> icon=<what the area holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> variant=dark tone=text`, `mds-tooltip target=<the area it names> relation=label placement=right disable-auto-placement`, `mds-text typography=part tag=h2`, `mds-list marker=none`, `mds-list-item`, `mds-button href=<the page of the area> variant=primary tone=text current`, `mds-button href=<the page of the area> variant=dark tone=text`, `mds-modal position=left` |
| `side-column` | sections: many |  | the sections in a column of w-side-column (240 px) at the start edge of the window, as tall as it, the bar over the page beside it: a navigation named after the sections, with a border at its end and its own scroll; its head, as tall as the bar, holds the product; the sections in the order of the work, in groups headed by their name when they have a subject in common; each a link as wide as the column inside its inline inset, rounded, its icon before its label, outline and filled when current (icon-current), on every row or on none (row-icons); the current one current in the accent (variant=primary); with areas (area-rail), the name of the area chosen then its pages; under the width of a tablet (768 px, where the list of list-and-detail folds too) the column folds into a drawer at the start of the window, always wide, opened by a button before the product in the bar, which closes when a row is chosen, the current one included; the person stays in the bar at every width | `mds-side-nav`, `mds-text slot=head typography=h6 tag=p`, `mds-side-nav-group label=<the subject its sections have in common>`, `mds-side-nav-item href=<the page on screen> label=<the name of the section or of the page> current`, `mds-side-nav-item href=<the page of the section> icon=<what the section holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> label=<the name of the section>`, `mds-header menu=none nav=all`, `mds-button type=button icon=<the menu, mi/baseline/menu> variant=dark tone=text aria-label=<what it opens, the sections>` |
| `pages-beneath` | sections: many; section-pages: several; pages-per-section: few |  | a section with a few pages in the side column: a button named after the section, with its icon and an arrow at its end, that opens and closes its pages beneath it (aria-expanded), never a link; its pages indented on a line at its start, links with no icon, the current one current in the accent; open when it holds the page on screen, and then current=section in the tone of the other rows; in the narrow column (collapsible) its icon opens its pages in a menu beside it, headed by the name of the section | `mds-side-nav-item icon=<what the section holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> label=<the name of the section> current=section`, `mds-side-nav-item icon=<what the section holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> label=<the name of the section>`, `mds-side-nav-item href=<the page> label=<the name of the page> current`, `mds-side-nav-item href=<the page> label=<the name of the page>` |
| `row-counts` | sections: many |  | a count at the end of a row whose section holds items that wait for the person (to sign, to check), never a total: a neutral badge, the number in the name of the link too; in the narrow column a dot on the icon, the number in its tooltip | `mds-side-nav-item count=<how many wait> count-label=<what waits for the person>` |
| `collapse` | sections: many; width: collapsible |  | the button at the head of the side column, after the product, that narrows the column to its icons (1700, as wide as the bar is tall) and widens it again, named by its tooltip; narrow, the product leaves the head and the button takes its place, every row is its icon named by its tooltip, the headings of the groups stay for a screen reader only and a separator stands between the groups; with areas, narrowing closes the column of the pages and leaves the rail; the choice of the person is kept from page to page and visit to visit; the drawer under the width of a tablet is always wide | `mds-side-nav collapsible` |
| `column-foot` | sections: many |  | the foot of the side column, pinned under the sections that scroll, a border above it: a few sections used seldom (the settings of the application, the help), rows as the others; never actions (Esci, the mode, a theme), which stay in the menu of the person | `mds-side-nav-group slot=foot`, `mds-side-nav-item href=<the page> icon=<what the section holds, mi/outline/...> icon-current=<the same icon filled, mi/baseline/...> label=<the name of the section>` |
| `platform` | sections: many |  | when the application lives inside a platform of applications: in the side column, under its head and before the groups, a link out of the application to the platform, its arrow back before its name, a separator after it | `mds-side-nav-item slot=platform href=<the platform> icon=<an arrow back, mi/baseline/arrow-back> label=<where it goes, Torna a and the name of the platform>` |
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
- With many sections (`sections: many`) the page is a frame as tall as the window: the side
  column at the start edge, as tall as the window, then beside it the page, the bar on top of
  it and the main under the bar, each scrolling on its own (`overflow-y-auto`), as the list of
  `list-and-detail` stands beside its detail; the bar never moves, so the `auto-hide` and
  `appearance-set` of `mds-header`, which follow the scroll of the window, do nothing there.
  `mds-header menu="none" nav="all"`: from the width of a tablet the bar holds the person only;
  under it, the button that opens the drawer, `mi/baseline/menu`, then the name of the
  application, then the person.
- The side column is `mds-side-nav`, the first child of the frame (`tablet:grid-cols-[auto_minmax(0,1fr)]`:
  `auto`, as the column sets its own width). It is `w-side-column` wide
  (`--magma-width-side-column`, 240 px, `widths`), the width of the list of `list-and-detail`,
  with a border at its end and its head as tall as the bar (`1700`): the name of the application
  in its `head` slot (`mds-text typography="h6" tag="p"`); then a `nav` named after the sections,
  its own scroll, and `gap-between-fields` between its groups. A group is an
  `mds-side-nav-group` named by its `label` (`titles`, `part`), its rows `mds-side-nav-item`
  with `href`, rounded as a button is, their icon (`mi/outline/...`, filled on the current one
  through `icon-current`, `mi/baseline/...`) and their label at the start. The current one is
  `current`: the tint of the accent, the label in the accent, the icon filled. When the
  application lives inside a platform, the link out of it is an `mds-side-nav-item` in the
  `platform` slot, a separator under it.
- A count (`row-counts`) is `count` on the row, what it counts in `count-label`: a neutral badge
  at the end of the row, the number in the name of the link ("Pratiche, 12 da lavorare").
- The foot (`column-foot`), when there is one, is an `mds-side-nav-group` without a label in the
  `foot` slot, a border above it: it stays at the bottom while the sections scroll over it.
- A few pages beneath a section (`pages-beneath`): the section is an `mds-side-nav-item` without
  `href` that holds its pages, `mds-side-nav-item` links with no icon; it opens and closes them
  beneath it, indented on a line at its start, an arrow at the end of its row. The section that
  holds the page on screen is `current="section"` and opens by itself.
- Areas (`area-rail`): a rail `1600` wide at the start edge, a border at its end, its head as
  tall as the bar, then the areas as `mds-button href` with their icon alone, centred, each named
  by an `mds-tooltip relation="label" placement="right"`; beside it the side column, its head
  the name of the application, then the name of the area (`part`, `h2`) and its pages.
- Collapsible (`width: collapsible`): `collapsible` on `mds-side-nav`, which draws the button
  at the end of its head (`mgg/action-hide-sidebar-left`, named by its tooltip, "Riduci la
  colonna"). Narrow, the column is `1700` wide: the button alone at its head
  (`mgg/action-show-sidebar-left`, "Allarga la colonna"), every row its icon alone, named by its
  tooltip; the headings of the groups read and not shown, a separator between two groups; a count
  a dot on its icon; a section with pages opens them in a menu beside its icon, the name of the
  section first. The component keeps the choice in the browser (`memory="local"`), or the
  product does (`memory="none"`, `narrow` and `mdsSideNavNarrowChange`). With areas, narrowing
  closes the column of the pages and leaves the rail.
- Under the width of a tablet (768 px, `tablet:`), where the list of `list-and-detail` folds
  too, the column folds into a drawer: `mds-side-nav` moves its column into an `mds-modal` at the
  start, always wide (the rail and the column of the pages side by side, with areas), opened by
  the button of the bar through `opened`; choosing a row closes it, the current one included. On a tablet the
  page keeps 528 px beside the column.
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
| `one-bar` | The application has one bar: mds-header with one mds-header-bar, first in the page, or first in the page beside the side column; the page starts under it, with no room reserved by hand. | review |
| `sections-are-links` | The sections are links to their pages (mds-button with href), the current one marked with current, or current="section" on a page inside it; a section with several pages opens them instead (link-or-menu); never a button that runs a script to change page, never aria-current, a tone or a border set by hand to mark the current one (the side column marks its current row with the accent, current-row). | review |
| `link-or-menu` | A section is a link to its page or the button that opens its pages, never both: the button only opens them and carries an arrow at its end (icon-position="right" in the bar, after its label in the side column), and the main page of the section is the first of its pages. | review |
| `current-in-menu` | The section or the area that holds the current page is marked with current="section" (its button in the bar, the section of the side column, the area of the rail), and the page with current: the navigation says where the person is with the pages of the section out of view. | review |
| `menu-of-links` | The menu of a section, in the bar or beside its icon in the narrow side column, is navigation, not a menu of actions: mds-dropdown with role="group", right after the button of the section, its pages links in the order of Tab; never the default role="menu", which belongs to the menu of the person. | review |
| `every-width` | Every section and every page of a section is reached at every width: with few sections, in the bar from the width of the desktop and in the menu of the bar under it, the pages of a section under its name; with many, in the side column from the width of a tablet and in its drawer under it, always wide; never menu="none" on a bar that holds sections. | review |
| `person-named` | The button of the person is named after them ("Account di Mario Rossi") and their menu opens with their name: the person always sees who is signed in. | review |
| `side-column` | With many sections, the sections live in one column at the start edge of the window, as tall as it, the product at its head and the bar over the page beside it: a navigation named after them, scrolling apart from the page; under the width of a tablet in a drawer at the start, opened by a button before the product in the bar; never in the menu of the bar, never in a column the page scrolls away. | review |
| `current-row` | The current row of the side column is current in the accent (variant="primary"): a tinted area, an accent label and its icon filled (icon-current), seen in both modes; the rows are inset and rounded, never a border at their start; the section or the area that holds it is current="section" in the tone of the other rows. | review |
| `icons-every-row` | In a collapsible side column every row has its icon, outline and filled when current, since the narrow column shows nothing else; in a fixed one every row has its icon or none does (row-icons), never some. | review |
| `row-counts` | A count stands at the end of a row only when items of the section wait for the person, never a total: neutral (mds-badge variant="dark" tone="weak"), the number in the name of the link too; in the narrow column a dot on the icon, the number in its tooltip. | review |
| `foot-of-links` | The foot of the side column holds links only, to the sections used seldom; the actions (Esci, the mode, a theme) and the account stay in the menu of the person. | review |
| `collapsible` | A collapsible side column narrows and widens by one button at its head, with aria-expanded and named by its tooltip; narrow, every row is its icon, named by its tooltip (relation="label"), and a section with pages opens them in a menu beside it; the choice of the person is kept between pages and visits; the drawer under the width of a tablet is always wide. | review |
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
| `logo` | the name of the application, as text | put the logo of the product in its place, an mds-img with the name of the application as its alt; in the narrow side column the logo stays at the head, the button to widen it under it |
| `few-in-column` | with few sections, the sections in the bar | put them in the side column as with many sections (side-column), the same at every width of the product |
| `row-icons` | an icon on every row of the side column, outline and filled when current | leave the icons out of every row of a fixed side column (width: fixed), where the sections have no icon that reads at a glance |

## Situations

<!-- Generated from the frontmatter: edit it there, then run nx run stencil:generate.pattern -- --sync. -->

Situations every application has, each with the regions it shows: they give the examples, the texts and the keywords. The situations of a product's own domain go in its layer.

| Id | Situation | Regions |
| --- | --- | --- |
| `back-office` | A back office with four sections, an operator signed in | `bar`, `product`, `sections`, `person`, `menu`, `main` |
| `many-sections` | An application with a dozen sections in three groups, two with items waiting, a foot with the settings and the help, an operator signed in | `bar`, `product`, `person`, `side-column`, `row-counts`, `column-foot`, `platform`, `main` |
| `public-service` | A public service a citizen opens before signing in | `bar`, `product`, `sections`, `sign-in`, `menu`, `main` |
| `section-menus` | A back office with four sections, two of them with several pages, an operator signed in | `bar`, `product`, `sections`, `section-menus`, `person`, `menu`, `main` |
| `platform-app` | An application of a platform of applications, a dozen sections in three groups, two with items waiting, an operator signed in | `bar`, `product`, `person`, `side-column`, `row-counts`, `column-foot`, `platform`, `main` |
| `pages-beneath` | An application with eight sections, two with items waiting, three of them with a few pages each, an operator signed in | `bar`, `product`, `person`, `side-column`, `pages-beneath`, `row-counts`, `column-foot`, `platform`, `main` |
| `areas` | A suite of five areas, each with many pages, an operator signed in | `bar`, `product`, `person`, `area-rail`, `side-column`, `row-counts`, `column-foot`, `platform`, `main` |
| `collapsible` | An application open all day, a dozen sections in three groups, an operator who narrows the column to give the page more room | `bar`, `product`, `person`, `side-column`, `row-counts`, `collapse`, `column-foot`, `platform`, `main` |
| `collapsible-pages` | An application open all day, eight sections, two with items waiting, three with a few pages, the column narrowed and a section opened from its icon | `bar`, `product`, `person`, `side-column`, `pages-beneath`, `row-counts`, `collapse`, `column-foot`, `platform`, `main` |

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
  from the `nav` of the bar; each group is a list named by its heading (`aria-labelledby`),
  which stays for a screen reader in the narrow column (`sr-only`). The current row is
  `current`, `aria-current="page"`, and its mark is not only a colour: the label is bold and
  the icon filled. The foot is a second `nav`, named after what it holds.
- A count is in the name of its row (`aria-label`), the badge `aria-hidden`: a screen reader
  reads "Pratiche, 12 da lavorare" once.
- A section with a few pages is the disclosure of the WAI-ARIA APG: a button with
  `aria-expanded` and `aria-controls` on the list of its pages, which follows it; Enter and Space
  open and close it, Tab walks its pages.
- In the narrow column the tooltip of each row is its name (`relation="label"`,
  `aria-labelledby`): it shows on the hover and on the focus of the keyboard, Esc hides it. The
  button that narrows and widens the column says its state with `aria-expanded`. The menu of a
  section beside its icon is `role="group"`, as in the bar.
- The rail of the areas is in the `nav` of the sections, before the column of the pages: Tab
  walks the areas, then the pages of the area chosen.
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
- The groups of the side column are named after their subject ("Sportello", "Registri"); a
  section with pages and an area after their subject too ("Anagrafe").
- A count says what waits in the name of the row: "Pratiche, 12 da lavorare", "Scadenze, 3 in
  arrivo"; the badge shows the number only.
- The foot holds what is used seldom: "Impostazioni" (of the application, not of the account),
  "Assistenza". The button of the collapsible column: "Riduci la colonna", "Allarga la colonna".
- The link out of the application names where it goes: "Torna a" and the name of the platform,
  or "Torna alla piattaforma".

## Magma gaps

- The rail of the areas has no component yet: its preview draws it with a prototype
  (`data-prototype="mds-side-nav-rail"`, the name of its proposal until #1728 decides it), so a
  product with areas writes by hand the rail, the column of the pages of the area beside it and
  the drawer that holds both.
- In the narrow column `mds-side-nav` hides its head, a logo of the open choice `logo` included:
  the logo kept at the head over the button that widens the column waits for the component.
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
| 2026-12-22 | Two more variables of the side column: how many pages a section holds (`pages-per-section`, with `section-pages` as the levels) and whether the column narrows (`width`); the kinds of side navigation are their combinations | Read from 14 layouts of other products in three kinds, basic, collapsible and multi-level (`.claude/research/app-shell-images.md`, `/magma-dev:reference-images`): the kinds mix, a collapsible column with a second level among them (M2, M3). The maintainer's choice, two variables over one with three values. https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-22 | The side column runs the whole height of the window with the name of the application at its head; the bar stands over the page beside it and holds the person | All 14 layouts run the column the whole height with the name at its head. Chosen on renders over the column under the bar (as written on 2026-12-21) and over the person at the foot of the column (8 layouts out of 14): the person stays where every page of Magma has them. https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-22 | The current row is `current` in the accent (`variant="primary"`), the rows inset and rounded; no border at its start | 14 layouts out of 14 mark the current row with a filled area, inset and rounded, never a border; E and M1 show it readable in a dark interface. Chosen on renders in both modes over the border at the start (2026-12-21) and over the area of `current` alone, barely seen in the dark mode. https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-22 | An icon on every row, outline, filled when current through `icon-current`; required in the collapsible column, every row or none in a fixed one | Every layout has icons on its rows, and the narrow column has nothing else. Outline at rest and filled when current: the maintainer's choice, now that `mds-button` changes its icon with its state (#1264). https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-22 | The second level of the side column in two forms: a few pages beneath their section (`pages-beneath`), areas in a rail with the pages of the area chosen beside it (`area-rail`); not a panel opened beside the column | The three forms of the layouts: beneath (A U1 U2 E M1 M2), rail and panel (U1 X M1 M4), panel beside (M2 M3). Chosen on renders: the panel beside takes two wide columns, about 480 px of the page at 1280. https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-22 | The collapsible column: the button at its head, the name of each row in a tooltip when narrow, a separator between the groups, `1700` wide; a section with pages opens them in a menu beside its icon; the choice kept by the component, which the product may take over | The layouts show the button at the head (P), the tooltip (U2, M2, M3), the lines (P U2 E); none shows how the pages of a section are reached when narrow, nor whether the choice is kept. The maintainer's choices on renders. https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-22 | Counts at the end of a row where items wait for the person, a dot in the narrow column; a foot of the column for the sections used seldom, links only | Counts in 9 layouts out of 14 (A F P U2 M1 M2 M4), a foot in 3 (F P K). Actions as rows (P K X), cards that sell an upgrade (P) and items of the content as rows (X) stay out: not navigation, against `sections-are-links`. https://github.com/magma-design-system/magma/issues/1718 |
| 2026-12-22 | The side column takes its width from the role of `widths`, `w-side-column` (240 px), the width of the list of `list-and-detail`; the rail and the narrow column stay with the component (#1721) | One role for the two columns, so a theme moves both; named after the region of `app-shell`. The maintainer's choices on #1719. https://github.com/magma-design-system/magma/issues/1719 |
| 2026-12-22 | The side column is `mds-side-nav`, its groups `mds-side-nav-group` and its rows `mds-side-nav-item`: the drawer under the width of a tablet (`opened`, as `mds-modal`), its closing on a row, the narrowing and its memory (`memory="local"`, or `none` when the product keeps it), the counts (`count`, `count-label`), the pages beneath a section and the link out to the platform (`platform` slot) are the component's; the rail of the areas stays a prototype (#1728) | The maintainer's choices on #1721: everything but the areas in the first version, three tags, the drawer opened as `mds-modal` opens, the memory in the browser or in the product, the count as text of the application, the head, the platform and the foot as slots. The look was kept on renders next to the prototype in both modes. The preview `collapsible-pages` shows the menu of a section closed: it opens on a click inside the component, which a preview cannot make. https://github.com/magma-design-system/magma/issues/1721 |
