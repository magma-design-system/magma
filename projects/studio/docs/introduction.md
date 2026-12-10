# The introduction

The first page of the studio, its home: what the studio is for, where the work starts and how it
goes, with no control of the stages.

Addresses: `#/introduction`, which a start with no address opens; `#/introduction/starts` opens it
at its starts. `#/start`, the address of the Start page it was, opens it too, and `#/opening`, the
address of the view Opening it took the starts of (#1649), opens it at its starts: the router
writes the address of the page in their place.

The first page of the studio (`src/features/introduction/`, the Start page until #1402) is an
introduction, not a tool: it says what the studio is for and holds the starts of the work, with no
control of the stages (the rule read again on 2026-11-30: never the controls of the stages; the
starts here), in three parts (2026-11-27, on their renders; the starts since #1649):

- **the hero**: what the studio is for and what it offers (`FEATURES`, each line with its source
  in the code, an `mds-list`), on a band of the accent, beside a short play. A banner of a product
  (`hero.html`, an `mds-banner` of a back office with its text, its icon and its actions) in an
  iframe its own size is painted with the configuration Magma builds with, drawn pale at two
  levels: its text (`theme.text`, the text targets of Weights) pinned to pale steps of its
  ramp under every floor of the contrast gate (`POOR_STEPS`, steps 6, 7, 8 and 9: Lc 48.5, 36.2,
  25.0 and 15.2 on the banner against the floors 75, 75, 45 and 30; a pin and not a lowered target,
  since the engine holds a target to its floor on the washes of its family, #1414), and the ramp of
  its accent family faded (`PALE_RAMP`, its contrast ratios at 0.6 of
  themselves, a scale of the configuration). Three trays on the default surface come out from
  behind the banner, one at a time, with a light elastic movement: over it, the problem; under it,
  the fix, while the pins move a step at a time to the steps the engine picks for Magma
  (`magmaSteps`) and the ramp comes back to its own, the targets of Magma at the eighth step; then a
  smaller tray that says the issues are fixed, with **Replay**. The fix shows three indicators,
  Texts, Icons and Actions, each the pair of the gate that holds what the banner paints (`CHECKS`,
  the source of each beside it), and an `mds-progress` of the pairs brought back over their floor
  (`solved`), red while every indicator is under its floor, yellow once one meets it, green when
  the gate passes (`tone`). Each step runs what an edit in the stages runs
  (`demo.ts`), so nothing the play shows is drawn by hand; the last step is the
  committed configuration, untouched. The play runs once, in under five seconds (`PLAY_MS`), so
  it needs no pause (WCAG 2.2.2); Replay plays it again and gets the focus back at the end. The
  banner stays where it is, the room of its trays kept, so the band never changes height. Its
  figures are hidden from assistive technologies, the trays back behind the banner are `inert`,
  and a caption hidden from the eye says what the play shows. With less motion asked
  (`prefers-reduced-motion`) the play does not run by itself and the trays do not move. The
  elastic is a `linear()` curve of `introduction.css`, a light bounce beside it to compare
  (`--intro-ease-tray`); the banner is a document of its own (`applyFrame`), its height read by
  the hero, which CSS cannot give an iframe. Under the text, the main action (`starts.tsx`,
  #1649; decided on 2026-11-30): **Resume the draft** when the studio holds one, at the stage it
  was on, with a line beside it that says how many changes since the last exit and where; else
  **Open Magma's preset**, on Colours. The studio holds a draft when its preset is not Magma's as
  it ships (`hasDraft`), with changes or none: a preset taken out by the exit is still the work,
  so the hero resumes it and never opens Magma's preset over it, which no toast would undo. The
  main action is large (`lg`): of the default size, white among the white texts of the band, it
  got lost (vittorio, 2026-12-04). It stands apart from the title and its text as the row of
  actions that closes a container (rhythm `content-actions`, 600): at `title-content` it read as
  one more line of the text (vittorio, 2026-12-10). Behind the band, the **magma** (`magma.ts`,
  chosen on its render on 2026-12-06 over ropy lava lines): molten stone, a fragment shader on a canvas, the band
  the molten rock and darker stone dissolving in it. It paints only the accent fill and the fills
  of its hover and active states, which keep the ink of the band, so the text never reads worse
  than on the plain fill; it stays quiet over the text, a region it reads from the page at every
  frame; it moves only while the play runs (under five seconds, WCAG 2.2.2) and never with less
  motion asked; with no WebGL the band keeps its fill;
- **choose where to start** (`Starts` of `starts.tsx`, #1649; the view [Opening](opening.md) until
  then), right under the hero, in the column of the page, each card saying how it starts the theme
  of the product, in this order (vittorio, 2026-12-10, on the render): a brand colour with its
  field, which becomes the accent on the grounds of business (`BRAND_BASE`); the ready themes
  Magma ships, told apart by their grounds, the warmer and the cooler (`groundsWarmth` of
  `src/engine/opening.ts`: the b* of Lab of their surfaces in light, editorial the warmer, business
  the cooler), each with its modes and its colours by role in light (its grounds and texts, its
  accents: `readyThemeColours`), as `mds-swatch` squares at the distance of the markers, each named
  by its role and read from its tooltip; last Magma's preset with **Import a preset** (and **Open
  Magma's preset** too when the hero resumes the draft). Each start is an `mds-card` (its header
  the muted icon and the title, its footer its action, in the primary weak tone; the import an
  outline), two a row from `--container-two-cards` (52.25rem of the section: a card keeps the two
  actions of Magma's preset on one line) in rows as tall as the tallest, so the footers line up;
  one under the other below it, each its own height. Every start opens a whole work and leads on
  to Colours; over work with changes a toast brings it back (`src/state/opening.ts`), which the
  line under the title says. The draft is never a card: the hero resumes it;
- **the parts of the theme** (vittorio, 2026-12-10, on the render of piece 3: the section tells
  the architecture of the theme a product takes from Magma, the parts that make it, not the
  steps of a work): Colours, Weights, Themes and Exceptions, each built on the one before, in the
  order of the stages (`FLOW`), then the full review, the whole theme. A row each with its icon,
  its place ("Part 1", "The whole theme"), what it is in the theme (the aim of the entity its view
  works on, object model, section 4) and the link that opens its view, named by the work it opens
  on that part, not by the view (Balance the weights, Edit the themes; vittorio, 2026-12-10), in
  the primary weak tone, so it reads as an action without competing with the main action; the line under the title says
  that any part opens alone (the weights, when the colours already suit). The rows close with a
  rule under the last, as each opens with one, so the table stands apart from the line under it.
  The icon is an `mds-avatar` of the primary weak tone, as the kind of a start (a bare `mds-icon`
  paints with `fill`, so the class of a text colour left it black; vittorio, 2026-12-10). A row
  stands in one line from `--container-stage-row` of the section (`calc(40ch + 399px)`: the
  sentence keeps 40 characters a line beside the icon, the name and the link, its criterion in
  `src/tailwind.css`); narrower, the name, the sentence and the link stand one under the other
  beside the icon, the link at the distance of an action from its text. The links are all as wide
  as the widest, on one level (vittorio, 2026-12-10): each row is a subgrid of the list, so the
  column of the links is one for every row, and each link stretches over it. Then the line of what
  else the bar holds (object model, section 5): Groups, the Theme section and the rules, each a
  link to its page, since on a narrow screen the bar folds them into its menu. The list is written
  in the classes of Magma; the sheet keeps the frame of the page and the hero.
