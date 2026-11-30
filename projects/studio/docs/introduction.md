# The introduction

The first page of the studio, its home: what the studio is for, where the work starts and how
it goes, with no control of the stages.

Addresses: `#/introduction`, which a start with no address opens; `#/introduction/starts`, which
opens it at its starts; `#/start`, the address of the Start page it was, opens it too, and
`#/opening`, the address of the opening, opens it at its starts, the router writing the address
of the page in their place.

The first page of the studio (`src/features/introduction/`, the Start page until #1402) is an
introduction, not a tool: it says what the studio is for and holds the starts of the work, with no
control of the stages. Its rule was "no control of the work" until 2026-11-30, when the starts of
the [opening](opening.md) came here and the opening went (`.claude/research/studio-home-layout.md`
of the repository, the four questions, all as proposed): "never here the controls of the stages;
the starts are here". Three parts, the first and the last chosen on their renders (2026-11-27):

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
  the hero, which CSS cannot give an iframe. Under the text, the main action of the page
  (`HeroAction` of `starts.tsx`): **Resume the draft** when the work has a draft (changes since
  the last exit), at the stage it was on (`workPlace`), with a line that says how many changes and
  where ("3 changes, you were on Weights"); else **Open Magma's preset**, on Colours. The draft
  shows there alone, never also as a start;
- **where you start** (`starts.tsx`), right under the hero, in the column of the page: the starts
  as cards (`src/shared/ui/starts.tsx`): each an `mds-card`, silent, its header the icon (muted)
  and the title, its content the text, the swatches or the field, its footer the actions; all of
  one height (a grid of `auto-rows-fr`, each card `h-full`, the footers at the foot), the labels
  of the swatches in the typography of the label of a field (the maintainer chose cards over
  banners on their renders, 2026-11-30), two a row where the column holds them
  (`--container-two-cards`, 40rem), one under the other on a narrow window. **Magma's preset**,
  with **Import a preset** (the preset of a project from its JSON file; an error shows over the
  starts), and **Open Magma's preset** too when the hero resumes the draft; **a brand colour**,
  its field and **Start from this colour**; the **ready themes** Magma ships, each with its
  tint, its accent and its modes and its colours by role in light, as the generator makes them
  (`readyThemeColours` of `src/engine/opening.ts`): **Backgrounds and text** (three surfaces of
  its tint and two of its texts) and **Accents** (the fill and the wash of the variant of each
  accent role), then **Start from** it. What each start opens is said in
  [opening.md](opening.md); every one leads on to Colours, and over work with changes a toast
  undoes it;
- **how the work goes**: the stages in order, from Colours to the full review (`FLOW`), a row
  each with its icon, its place, what it does and the link that opens it, in the primary weak
  tone, so it reads as an action without competing with the main action of the hero; then the
  line of what is outside the stages, the Theme section and the rules. The list is written in the
  classes of Magma; the sheet keeps the frame of the page and the hero.
