# Themes

Stage 3: the tint, the accents and the modes of a theme, judged on the scene of a product.

Addresses: `#/themes`, all the themes, and `#/themes/<name>`, the theme of that name at the
centre (alias `#/colors/themes`, the Themes page of the Colors section it was).

**Themes** (`src/features/themes/`; the Themes page of the Colors section until #1404) holds a
theme at the centre, the one the address names (object model, section 5, "3. Temi"). Its layout
was decided on 2026-11-30 (`.claude/research/studio-themes-layout.md` of the repository, the four
questions, all as proposed, then the notes on the first render): the workspace of
[Colours](colours.md) (`.studio-workspace` of `src/style.css`, the container `workspace`), from the
desktop of Magma three regions, the list | the controls of the theme, a column of a form that
scrolls | the scene, the widest, fixed while the controls scroll; under the desktop one region at
a time, chosen from an `mds-tab-bar` at the bottom, **Themes** (the list, or all the themes),
**Edit** (the controls), **Scene**, the scene drawn on a narrow window too (it was not drawn there
until then). Every page stays without a horizontal scroll down to 320px of window.

**All the themes** is the first state of the stage, at `#/themes`, and the address of a theme the
preset has none of leads there too (the base was opened until 2026-11-30): controls and scene give
way to the themes as the banners of the starts of the home (`src/shared/ui/starts.tsx`), in the
order of the list, two or three a row: the tint, the accent and the modes of each, its verdict per
mode (`ThemeVerdict`), its colours by role (`themeColours` of `src/engine/theme-list.ts`), and its
actions: **Open** it, and **Full-screen preview**, a secondary link to the theme in the
[Theme section](theme-section.md) (`#/theme/<name>`). The headline of a banner is text, so the
name opens the theme through its first action.

The list beside holds New theme, **All the themes**, then the themes of the preset (`themeRows` of
`src/engine/theme-list.ts`) in two groups: **Ready themes**, the base theme, `business`, and the
ready themes Magma ships, `editorial`; then **Themes of the product**. Each theme is an
`mds-entity` (the maintainer, 2026-11-30, after the first render): its name; in its `detail` the
colours it is told by, its background, its text, its accent and its AI accent (`keyColours`); in
its `action` the button that opens it and, only when the theme has pairs under their floor, a
warning (`variant="warning"`) that says how many and in which mode and opens the theme with its
pairs in view (their detail open and brought to the top of the controls). The theme at the centre
takes the wash of the accent through the public `--mds-entity-background` (`themes.css`) and
`aria-current`. The verdict per mode left the list: it stands in the head of the theme and on all
the themes. A theme whose name cannot be used says it is not painted until it has one.
**New theme**, the main action of the list, opens a dialog (`new-theme.tsx`, an `mds-modal`,
decided on 2026-11-30; it led to the [opening](opening.md) until then) with the two starts of a
theme, the banners of the introduction (`src/shared/ui/starts.tsx`): the ready themes, with their
colours by role, and a brand colour. Each adds a theme of the product to the work that is open,
which keeps its changes (`addThemeFromReady`, `addThemeFromColour` of `src/state/themes.ts`), and
the stage opens the new theme; Cancel adds nothing.

The theme at the centre: its name, the title of the page, a badge of what it is (base or ready),
the verdict of the contrast check, and the menu of its
actions, **Delete theme**, for every theme but the base, which is `:root`: its family stops
generating surfaces and stays in the palette, undone from a toast (`deleteTheme` of
`src/state/themes.ts`). Under the name a line of what the theme is, the base on `:root`, a ready
theme or a theme of the product, with the `data-theme-name` a page wears it with; its verdict per
mode; and its pairs in a closed detail, as in Colours, the pairs of the whole theme
(`TouchedPairs` with `whole`, `cellsOfTheme` of `src/engine/touched.ts`).

Then its fields, in two sections with a title (2026-11-30): **The theme** (Name, Tint, Modes) and
**Accents** (Accent, AI accent), each family named with its swatch and a link to Colours, which
selects it there:

- **Name**, for a theme of the product. Each theme is named apart from the family it is drawn
  from: `editorial` is drawn from `bisque`. The names of the themes Magma ships
  (`semantic.config.ts`, `themes`) are reserved, the deprecated ones included, so a theme of a
  product never takes one, and a name is lowercase words joined by hyphens (`THEME_NAME` of
  `semantic.model.ts`). A theme whose name cannot be used is listed with why, and is neither
  painted nor judged until it is renamed.
- **Tint**, for a theme of the product: a select of the families it may be drawn from, in the
  chromatic order of Colours (`tintChoices` of `src/engine/theme-list.ts`). Choosing one moves the
  theme to that family (`moveTheme` of `src/state/themes.ts`): the family it was drawn from stops
  generating surfaces, the new one starts, and its name, accents and modes go with it, undone from
  a toast (chosen on its renders, vittorio, 2026-11-27). The base and the ready themes say why
  theirs is fixed: the tint of the base is the neutral family of Magma, the tint of a ready theme
  comes with its file: a theme of one's own is made from it with New theme.
- **Accent** and **AI accent**: a select of the variants the role may point at, the one of the
  base marked, and the sample of the accent on the theme in light and in dark (`accentSample`):
  its solid fill with its ink and their APCA Lc, its soft wash with its ink.
- **Modes**: the colour modes the theme can be used in, the `color.modes` of a theme file (#1274):
  light and dark, the default, light only or dark only.

A theme can be drawn from a family of any group, one created in the studio included, except
`status` (`RESERVED_GROUPS` of `src/engine/groups.ts`): its families always generate surfaces, so
that banners, toasts and badges get a text role legible on their own tint, but a theme in a status
colour would mix with the messages that colour carries; the switch Generate surfaces of a status
colour (Colours) and of its group (Groups) is on and locked, and says so. A reference follows the
ramp of another family and the variants are references (`NO_SURFACE_GROUPS`), so neither is a
tint; nor is a family that backs another theme already.

Beside, the scene of the product in the theme (`ThemeScene` of `src/shared/ui/theme-scene.tsx`,
`fluid`, the scene of the [Theme section](theme-section.md) in a frame as wide as its region), with
the tabs **Light** and **Dark**, a mode the theme does not offer off and saying why, the switch
**More contrast**, and **Phone width**, which caps it at the width of a phone held upright: the
conditions it is judged under (object model, section 4, "Prove"). On a narrow window it is the
third region, which names its theme. The links Test in light and Test in dark to the Theme section
went with the Themes page (vittorio, 2026-11-27); all the themes link it again, full screen.

A region that scrolls clips what its children draw past its padding box on every side, the ring
of the focus, a shadow (`mds-entity`, about 5px on the sides and 9px below), the background of an
item selected: no region starts its content on its edge, the list and the controls keep the
gutter of the page on both sides, and where the controls meet the scene each keeps half of it
(`--spacing(300)`), in Colours too (`src/style.css`).

The other themes speak only when one breaks: the toast of the shell ([The shell](shell.md)), none
for the theme at the centre, whose verdict is in view. The canvas of the surfaces the Themes page
drew each theme on went with it (vittorio, 2026-11-27, on the renders): Weights keeps the purposes
of the roles (`src/shared/ui/role-purposes.ts`). The CSS of the themes is no block of the view but
a download of the menu of the exit, **Download the CSS of the themes**
([The preset in and out](preset.md)). Until Magma has a list and detail (#1262) and the
workspace layout (#1488), the workspace is its proposal.
