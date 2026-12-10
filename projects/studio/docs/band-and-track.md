# Band and track

A page beside Weights: the transparent roles of Magma 3 on every ground they land on, and the wash
of a theme that multiplies their alphas.

Address: `#/weights/band-and-track` (alias `#/colors/band-and-track`, the page of the Colors
section it was on the branch of Magma 3; a draft saved there, view `roles`, resumes here).

**Band and track** (`src/features/band-and-track/`, #1472; a page of the Colors section of the
branch of Magma 3 until its sync with the views of #1403 and #1404) stands beside Weights, as Scale
stands beside Colours: the wash of a theme belongs with the weights (decision 7 of #1623). Weights
links it from the group Band and track, under its texts; the strip of the stages shows Weights
while it is open, and its head holds the way back to Weights, the title with the verdict of the
contrast gate and the line of what it holds. The page itself is carried as PR #1622 made it.

It is a preview per transparent role: the real components of the band (`mds-tab`, `mds-filter`,
`mds-paginator`) and of the track (`mds-progress`, `mds-input-range`, `mds-radial-progress`,
`mds-stepper-bar`) on the page, a card, a well and a coloured fill, light and dark side by side,
each mode a frame of its own (`roles.html`), with the distance (OKLab L x 100) and the WCAG ratio
of the role to its ground under each, as on the board of the tracks. It paints the theme chosen in
the configuration edited (the scene of the state, `src/engine/scene-css.ts`). The measure reads the
colour the frame computes (a mix comes back as `oklab(... / alpha)`), lays it over the ground as
the browser composites it (`src/engine/composite.ts`), and runs once the transitions of the
components end, with no animation frame, which a frame out of view never runs
(`src/features/band-and-track/roles.ts`).

The page tunes the **wash** of that theme ("After this part" of #1472, decided by vittorio on
2026-11-20, `src/engine/wash.ts`): the wash intensity, above the categories, and the roles of the
category chosen (Band: the band and the selected option; Track: the track), each a multiplier of
its calibrated alpha (`semantic.transparent` of design-tokens): 1 is the value of Magma, 0 no ink,
2 twice it. Light and dark have values of their own, as the levels of Weights do: a row per value,
a column per mode the theme is used in, so a change made for one mode never moves the other, whose
consequences the person would not see. The selected option has an alpha in dark only (in light it
is the white chip), so its light cell says so. Under each range, the custom property it writes and
what bounds it.

- **Where the values live**: with the choices of the theme, mode by mode (`wash` of
  `src/engine/theme-choices.ts`, set by `updateWash` of `src/state/theme-choices.ts` and kept in
  the storage of the studio beside the names, the accents and the modes). What a theme leaves alone
  follows the base theme, then the layer, as an accent does; a theme moved to another tint takes
  its wash with it.
- **What the export writes**: the alphas the multipliers give, rounded to hundredths
  (`--magma-band-alpha: 4.96%`), and the intensity, in the CSS of the theme (`themesExportCss` of
  `src/engine/themes.ts`): the base theme on `:root`, which every theme reads, the others in their
  block, the dark alphas on the selectors the dark palette flips on (`darkScheme`), the intensity of
  dark with them. A value a theme sets in one mode is written in each of its modes, the other from
  the base theme or the layer: a sheet loaded outside the layers of Magma, as the frames load it,
  would otherwise give dark the value of light. The frames paint the page through that CSS, so they
  show what the theme exports. The gate takes one intensity for both modes, so the studio folds the
  intensity of each mode into the alphas it measures, as the browser multiplies them.
- **The bounds**: the top of each range is what the gate allows in its mode (`washBounds` of
  `src/engine/gate.ts`): the highest value at which the text on the band (category
  `text-on-band`) holds its floors, with more contrast too, against the baseline, the other values
  where they are; found by halving to the step of the range, the gate itself measuring each
  candidate. Under the range, the pair that fails first beyond it. The band and the track
  themselves have no floor, so the floor of every range is 0 and the track goes up to the top of
  the range, 2. On the configuration Magma builds with, the band of `business` in light stops
  between x1.25 and x1.30, where `text-muted` on the band over the page falls under Lc 75; in dark
  it stops between x1.60 and x1.70, where `text-muted` on the band over a card falls under Lc 75
  (measured at the sync of Magma 3 with main, 2026-12-10; before it every range of dark reached 2).
  A value set over its bound (the configuration changed since) is said under the range, and the
  gate fails it until the range is moved.

The engine generates the tokens once per configuration for the gate, the frames and the bounds
(`src/engine/tokens.ts`): a range of the wash changes no palette, and it emits at every step of a
drag.

The [full review](full-review.md) names the pairs of these roles by their categories: the text on
the band, the band and the track against their ground (reported, with no floor), and the frame of
the fields (#1466), the last two drawn as an edge on its ground.
