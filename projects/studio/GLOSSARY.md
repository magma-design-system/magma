# Glossary of the studio

The words of the studio (`projects/studio`) as decisions: the interface, its docs and its code
name each thing as this register does. Written with `v2:taxonomy` on 2026-11-20, from the object
model of the studio ([`studio.object-model.md`](studio.object-model.md)) and the words agreed on
2026-11-10. The format is the taxonomy register of the v2 plugin: the ID never changes, a rename
changes the names, a split keeps the old row pointing at the new ones. Marks: (person) decided
by the maintainer who balances Magma; (project: file) read from the repository; (proposed) an
inference or an edge with no source yet. `config` is
`projects/design-tokens/.magma-design-tokensrc.json`, `semantic` is
`projects/design-tokens/semantic.config.ts` (the Magma 3 branch for the transparent roles).

The studio speaks to the person with "tu", as the Italian of Magma does ([`docs/languages.md`](docs/languages.md)).

## Decisions (person, 2026-11-20)

| # | Conflict | Move | What changes where |
| --- | --- | --- | --- |
| 1 | "eccezione" (IT): function background vs baseline pair | rename, Italian only: the baseline pair is **coppia accettata** | register; `projects/studio/src/i18n-it*.ts` ("eccezione nota"); README |
| 2 | "stato" (IT): component state vs status families | rename, Italian only: the families are **colori di feedback**; alias `status` (public `--status-*` tokens) | register; i18n-it ("Famiglie di stato", "Stato, mai un tema.") |
| 3 | "superficie" / "surface": role vs what lies under an element | rename: **fondo** / **ground**; "superficie" stays the role | register; model |
| 4 | "livello" / "level": Start stages vs L% vs wash levels | rename: **passo** / **stage** for the flow (EN "step" is the ramp step), **luminosità** / **lightness** for L%; **livello** / **level** stays for soft/base/strong only | register; i18n-it (Start text, "Livelli di luminosità"); model |
| 5 | "step" (EN): ramp step vs flow step | solved by 4: the flow step is a **stage** | register |
| 6-7 | "configurazione" and "preset" for one thing; "tema" / "theme" for three | rename: the whole is the **preset** (Magma's, a product's); **tema** / **theme** is the file only; alias `config` and the config key `theme` (public CLI format) | register; i18n (Config menu, "Download config"); model; README |
| 8 | "tone" / "tono": neutral group vs component prop | alias: the group is **neutri** / **neutrals** in the interface; `tone` stays in tokens (public) | register; Palette group label |
| 9a | "pesi" / "bilanciamenti" for one thing | rename: **pesi** / **weights**; "bilanciare" stays the verb | register; i18n ("balances"); model; README |
| 9b | "candidato" / "proposta" for one thing | rename: **candidato** / **candidate** for both | register; model |
| 10 | none (2026-11-26): a new concept, **compatibile con Magma** / **Magma-compatible**, and the built-in mark the interface already shows ("Integrata") | new rows; a scale that is not built-in gets no name of its own, so the words do not grow | register; model |
| 11 | "eccezione" (IT): the person said "eccezioni" for the colours exported for a use outside Magma (2026-11-26); the register's exception is the background of a function | no rename: those colours are **casi fuori da Magma** / **cases outside Magma**, a phrase, not a concept of the studio | model |
| 12 | "gruppo" (IT): a group of families and an export group meet on the Groups page | qualify: the export group is always **gruppo di export** / **export group** (the interface says "export"); **gruppo** alone is the group of families | register; model |
| 13 | "start" (EN, 2026-11-27): today's Start page vs "the start" of a theme from a brand colour, in this register (`candidate`) | rename: the page that says what the studio is for is the **introduction** / **Introduzione**, the view that opens the preset the **opening** / **Partenza** (#1402); the code follows (`StartPage`, `section: 'start'`); the address becomes `#/introduction`, and `#/start` stays as an alias that opens it, so a link written before keeps working | register; README; code (`src/features/introduction/`, `src/shared/routes/routes.ts`) |
| 14 | none (2026-11-27): the cases outside Magma (decision 11) get a place, the view of the Groups page, which stays outside the stages; the side page Gruppo of the model (2026-11-26) is dropped before it was built | new row: **Gruppi** / **Groups**, the view; a scale that is not Magma-compatible serves only the families that paint nothing of Magma (person) | register; model (sections 4, 5, 12) |
| 15 | none (2026-11-27, #1404): the full review and the toast of the other themes name two things the model says in words, "guardato" and "si rompe" | new rows: **look** / **guardato**, the mark of a theme in a mode; **broken theme** / **tema rotto**, a theme a change made fail | register; code (`src/engine/review.ts`, `brokenSince` of `src/engine/gate.ts`) |
| 16 | "Partenza" / "opening" (2026-11-30, built in #1649): the view went, its starts came into the introduction | rename: the place where the work starts is **the starts** / **le partenze** of the introduction, "Where you start" / "Da dove parti" in the interface; **opening** stays the word of what a start does (`openMagma`, `src/state/opening.ts`) and of the address `#/opening`, an alias of `#/introduction/starts` | register; the docs of the studio; the model (section 5); code (`src/features/introduction/starts.tsx`, `src/shared/routes/routes.ts`) |

## Taxonomy register

| ID | EN | IT | What it is | What it is not | Contained in | Is a | Refers to | In the code |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `preset` | preset | preset | everything a project's colour is compiled from: families, contrast scales, weights, themes; Magma ships one, a product exports its own and installs it (person) | a theme, which is one file inside it | (root) | | | `config` (alias: the file name and `--config` of the design-tokens CLI are public) |
| `family` | family | famiglia | one colour of the palette and its ramp | a group | preset (config `colors[]`) | | contrast-scale (config `colors[].ratios`); family (config `colors[].alias`) | `colors[]`, `name` = `<group>.<name>`; `src/engine/families.ts`; in chromatic order (`src/engine/colour-order.ts`) |
| `family-group` | group | gruppo | the families of one kind, with the settings they share (ratios, formula, export); created freely, born with its first family, never named as a group the engine derives (`DERIVED_GROUPS` in `projects/design-tokens/src/lib/text-role.mts`: surface, border, text, wash, emphasis, inverse, fg); its families in chromatic order (person, 2026-11-26); its settings set in the view Gruppi (person, 2026-11-27) | a family; an export group | preset (config `groups`, the prefix of `colors[].name`) | | | `groups` |
| `export-group` | export group | gruppo di export | a name in the `export` field of a family or a group: the output files (JSON, CSS, GIMP) that hold its families; made in the view Gruppi from families ticked across groups, the theme's included (person, 2026-11-27) | a group of families | preset (config `colors[].export`, `groups.<group>.export`) | | family | `export`; one file per export group in the exits (`src/engine/exports.ts`); the batch export (`src/features/groups/batch.tsx`) |
| `neutrals` | neutrals | neutri | the group of neutral families: porcelain, kaolin, neutral, fireclay, bisque (person) | the `tone` of a component | preset (config `colors[].name` `tone.*`) | family-group (config prefix) | | `tone` (alias: `--tone-*` tokens are public) |
| `feedback-colours` | status colours | colori di feedback | info, success, warning, danger: the families that carry the outcome of a message (person) | a component state | preset (config `colors[].name` `status.*`) | family-group (config prefix) | | `status` (alias: `--status-*` tokens are public); `RESERVED_GROUPS` (`src/engine/groups.ts`) |
| `ramp` | ramp | rampa | the steps of a family in one mode, ordered by contrast, as many as its contrast scale has: ten on a Magma-compatible scale | a contrast scale | family (`createColorTokens`, `color[group][name][mode]`) | | contrast-scale | `tokens.color` |
| `ramp-step` | step | gradino | one of the steps of a ramp (01..10 on a Magma-compatible scale), or its seed | a stage | ramp (`color[group][name][mode][step]`) | | | `01`..`10`, `seed`; `01`..`NN` on a scale of NN steps |
| `contrast-scale` | contrast scale | scala di contrasto | the contrast targets shared by the families that use it, one per step: ten on a Magma-compatible scale | a ramp | preset (config `ratios`; the built-in ones in `projects/design-tokens/src/config/default-color.json` `ratios`) | | | `ratios`; under `wcag3`, `default` and `tint` hold the same targets; its page Scale (`src/features/scale/`, `#/colours/scale/<formula>/<name>`, alias `#/colors/contrast-scales`) |
| `built-in` | built-in | integrata | shipped with the design-tokens engine, not written by the preset: a contrast scale (`default`, `tint`, `tone` under `wcag3`; `default`, `tone`, `v1`, `v2` under `wcag2`) or a variant; the preset may redefine it, never rename or delete it, and a built-in scale keeps its number of steps (person, 2026-11-26) | a ready theme, which Magma ships as a theme file; Magma-compatible (`v1` is built-in with twenty steps) | | | | `ScaleOrigin` `builtin`, `builtin-overridden` (`src/features/scale/scale-parts.tsx`), `builtinScalesOf` (`src/state/scales.ts`), `BUILTIN_ALIAS_NAMES` (`src/engine/families.ts`); a scale that is not built-in has no name in the interface (`custom` in the code) |
| `magma-compatible` | Magma-compatible | compatibile con Magma | a contrast scale with as many steps as the roles of Magma name (semantic `scaleSteps`, ten today), and a family on such a scale (person, 2026-11-26); every family that paints Magma is on one, and a scale that is not serves only the families outside Magma, which go out as tokens alone (person, 2026-11-27) | a green verification: a compatible preset can still fail the contrast check | | | role (semantic `hueSteps` and the other steps the roles name) | semantic `scaleSteps`, `scaleStepList()`; `MAGMA_STEPS`, `isMagmaCompatible` (`src/engine/families.ts`), the badge of a scale in Colours, Scale and Groups |
| `weights` | weights | pesi | how much every neutral element and every transparent role weighs, per mode (person) | the old "balances", the same thing renamed | preset (config `theme`; semantic `transparent`) | | | `theme` (alias: public key of the config format); the stage Weights (`src/features/weights/`, `#/weights`, alias `#/colors/semantic-surface`), `src/engine/weights.ts` |
| `role` | role | ruolo | a named use of a colour that components paint with | a ramp step | (root of the contract: `semantic.config.ts`) | | ramp-step or surface it resolves to (semantic) | `--magma-*` |
| `surface` | surface | superficie | a neutral background role by elevation: sunken, muted, default, raised, overlay; in each mode never lighter than the one above it in that order of depth, equal levels allowed (person, 2026-11-27) | a ground | weights (config `theme.surfaces`) | role | tint (`--magma-tint-*`) | `--magma-surface-*`; the order: `pushSurfaces`, `surfaceOrderProblems` (`src/engine/weights.ts`) |
| `border` | border | bordo | a border role: muted, default, strong, focus | | weights (config `theme.borders`) | role | tint | `--magma-border-*` |
| `text` | text | testo | a text role: default, muted, subtle, disabled, on-emphasis, generated by a target | | weights (config `theme.text`) | role | target | `--magma-text-*` |
| `lightness` | lightness | luminosità | the OKLCH L% a surface or a border sits at, in one mode (person) | a wash level | surface, border (config `theme.surfaces.<mode>.<role>`) | | | `theme.surfaces`, `theme.borders` |
| `target` | target | obiettivo | the APCA Lc a text role is generated for | a floor | text (config `theme.text`) | | | `theme.text` |
| `wash` | wash | velatura | a background named by how marked it is | a surface; a band | weights (semantic `washLevels`) | role | lightness, at a distance from the page (`WASH_LEVELS` in `src/lib/wash.ts`, generated by `src/lib/state-color.mts`, #1427) | `--magma-wash-*`, `--wash-<family>-*` |
| `wash-level` | level | livello | soft, base, strong and the selected levels soft-selected and selected: how marked a wash is (person) | lightness; a stage | wash (`WASH_LEVELS`) | | | `WASH_LEVELS` keys |
| `band` | band | banda | the transparent background that holds the options you pick from | a wash | weights (semantic `transparent.roles`) | role | ink | `--magma-band` |
| `track` | track | traccia | the transparent track of a quantity | a band | weights (semantic `transparent.roles`) | role | ink | `--magma-track` |
| `wash-intensity` | wash intensity | intensità delle velature | one factor on the alpha of every transparent role | a wash level | weights (semantic `transparent.intensity`) | | | `--magma-wash-intensity` |
| `ink` | ink | inchiostro | the colour a transparent role lays over its ground | | weights (semantic `transparent.ink`) | | text (`text-default`) | `transparent.ink` |
| `theme` | theme | tema | the file a page wears: tint, accents, modes (person) | a preset | preset (`themes/<name>.json`; semantic `themes`) | | family (tint, accents) | `themes/*.json`, `data-theme-name`, `ThemeDef`; in the studio a family that generates surfaces, keyed by its short name (`src/engine/theme-list.ts`), set in the stage Themes (`src/features/themes/`, `#/themes/<name>`) |
| `ready-theme` | ready theme | tema pronto | a theme Magma ships: business, editorial | a product's theme | preset (`projects/design-tokens/themes/`) | theme | | `business`, `editorial` |
| `tint` | tint | tinta | the family a theme's neutral scaffolding takes; a theme of the product chooses it among the families, a ready theme keeps the one of its file (person, 2026-11-27) | the built-in `tint` contrast scale | theme (`color.tint`) | | family | `color.tint`, `--magma-tint-*`; `tintChoices` (`src/engine/theme-list.ts`), `moveTheme` (`src/state/themes.ts`) |
| `accent` | accent | accento | the brand role and the AI role, each pointed at a family | | theme (`color.accents`) | role | family | `accents`, `--magma-accent-*` |
| `mode` | mode | modalità | light or dark | | theme (`color.modes`) | condition (proposed) | | `color.modes`, `pref-mode-*` |
| `exception` | exception | eccezione | the colour or background of a function shared by several components that comes neither from the palette nor from a surface: the band of tabs and filters (person) | an accepted pair | preset (proposed: decided once, the same in every theme) | | role (band, track, field...); the components that adopt it | `transparent`, `fieldRoles` (semantic, on the branch of Magma 3); the stage waits for them (`src/features/exceptions/`, `#/exceptions`, person, 2026-11-27) |
| `component-state` | state | stato | rest, hover, active, current, disabled of a component | a status colour | exception (proposed: the grid of its components) | | | `:hover`, `active`, `current`, `disabled` |
| `candidate` | candidate | candidato | a generated, measured alternative, seen one at a time: of an exception, or of a theme from a brand colour (person) | a change | exception, or the starts (proposed: one parent per instance) | | | (none yet) |
| `introduction` | introduction | Introduzione | the first view of the studio, its home: what it is for and the starts of the work, with no control of the stages (person, model section 5; "no control of the work" until 2026-11-30) | a stage | (root of the flow) | | | `src/features/introduction/`, `#/introduction` (alias `#/start`, the address of the Start page it was) |
| `opening` | starts | partenze | where the work starts, a section of the introduction ("Da dove parti"): Magma's preset or a preset of a project, a ready theme, a brand colour; the draft resumed from the main action of the hero (person, 2026-11-30; a view of its own, "Partenza", until #1649) | a stage; the exit | introduction | | preset, ready-theme, draft (model section 5) | `src/features/introduction/starts.tsx`, `#/introduction/starts` (alias `#/opening`); the actions, `src/state/opening.ts` |
| `stage` | stage | passo | one step of the balancing flow: colours, weights, themes, exceptions (person) | a ramp step; a wash level | (root of the flow) | | | `STAGES` of `src/shared/routes/routes.ts`, `src/app/stages.tsx`, the pattern of the studio `magma/patterns/stages-in-order.md`; the views: colours (`src/features/colours/`, `#/colours`, alias `#/colors/palette`), weights (`src/features/weights/`, `#/weights`), themes (`src/features/themes/`, `#/themes`, alias `#/colors/themes`), exceptions (`src/features/exceptions/`, waiting for Magma 3) |
| `scene` | scene | scena | the product page a stage is judged on; it changes with the stage (person) | the verification | stage (proposed) | | theme | `scene.html`, `states.html`; a theme in a mode and a contrast beside its stage (`src/shared/ui/theme-scene.tsx`) |
| `condition` | condition | condizione | what the scene is judged under: mode, more contrast, breakpoint, ground (person) | | scene (`applyFrame`, `applyPrefs`) | | | `scene-prefs.tsx` |
| `ground` | ground | fondo | what lies under an element: page, card, well, coloured fill (person) | a surface role | condition (proposed) | | surface (page, card, well) | `TRANSPARENT_SURFACES` (gate, partial) |
| `verification` | contrast check | verifica del contrasto | the one check of the whole preset, every theme and mode, filtered on each stage (person) | the scene | preset (`gate.ts`) | | | `contrast-gate.ts`, `gatePairs`; whole in the full review, filtered in each stage (`src/shared/ui/touched-pairs.tsx`) |
| `pair` | pair | coppia | a foreground and a background measured in one mode and theme | | verification (`gatePairs`) | | role (two), theme, mode | `PairResult`; the pairs a change touches: `src/engine/touched.ts`, `src/shared/ui/touched-pairs.tsx` |
| `verdict` | verdict | verdetto | the outcome of the verification | | verification | | | `verdict.tsx` |
| `floor` | floor | soglia | the Lc or ratio the verification holds a pair to | a target | verification (`DEFAULT_TARGETS`) | | | `GateTargets` |
| `reported-pair` | reported pair | coppia segnalata | a pair under a target that does not block | an accepted pair | verification | pair (severity `warn`) | | `severity: 'warn'` |
| `accepted-pair` | known offender | coppia accettata | a pair under its floor that the baseline accepts: debt in view (person) | an exception | verification (`contrast-baseline.json`) | pair | | `baseline`, `baselinedFailures` |
| `change` | change | modifica | one edit, compared with the last exit | a candidate | preset (the draft, `state/draft.ts`) | | | `src/engine/changes.ts`, `changes` and `baseline` of `src/state/studio.ts` (counted from the last exit, 2026-11-27) |
| `exit` | exit | uscita | saving the preset (command) or downloading it (Pages) | | preset | | | `exitOf` of `src/state/exports.ts`, the split button of the bar (`src/app/shell.tsx`) and its menu (`src/app/config-menu.tsx`), `engine/exports.ts` |
| `full-review` | full review | giro completo | judging each theme in each mode before the exit, each marked as reviewed (person) | the verification | (root of the flow) | stage (proposed) | verification | `src/features/full-review/`, `#/full-review/<theme>/<mode>` (alias `#/colors/contrast-check`, the Contrast check page it was); `reviewItems` (`src/engine/review.ts`) |
| `look` | looked at | guardato | the mark the person sets on a theme in a mode in the full review, kept until a change touches that theme in that mode, then said to have changed after the look (person, model section 4, Verifica) | a verdict of the verification | full-review | | theme, mode | `Looks`, `printOf` (`src/engine/review.ts`), `looks` of `src/state/studio.ts` (`src/state/review.ts`, kept as `magma-studio:looks`) |
| `broken-theme` | broken theme | tema rotto | a theme that fails the verification in a mode where the preset at the last exit passed: a change broke it, and a toast says so (person, model section 4, Tema: "silenzio finché uno non si rompe") | a theme that failed already | verification | | theme, mode, change | `brokenSince` (`src/engine/gate.ts`), `broken` of `src/state/studio.ts`, the toasts of `src/app/shell.tsx` |
| `hue` | hue | tonalità | the hue of a colour, in OKLCH degrees | a family | family | | | `hueShift` |
| `hue-shift` | hue shift | spostamento di tonalità | the turn of the hue at the dark and light ends of a ramp | the saturation curve | family (config `colors[].hueShift`, or the root) | | | `hueShift` |
| `saturation` | saturation | saturazione | the curve of the saturation across a ramp, global or per family | the hue shift | family (config `colors[].saturation`, or the root) | | | `saturation` |
| `draft` | draft | bozza | the preset being edited, kept in the browser over a reload | an exit | preset (`state/draft.ts`, localStorage) | | | `state/draft.ts` |
| `preview` | preview | anteprima | a page of the studio drawn with the preset in a frame: the scene, the groups, the states, the hero | the scene alone | (root of the previews) | | theme | `frame.ts`, `scene.html`, `groups.html`, `states.html`, `hero.html` |
| `rules` | rules | regole | the design language, the patterns and the blocks of Magma, read only; "Regole", not "Comportamento", which does not fit the bar beside the preset at its narrowest width (2026-11-10) | a stage of the balancing | (root; where it goes in the redesign is open) | | | `BehaviorPage` (`src/shared/routes/routes.ts`), `RulesPage` (`src/features/rules/`) |
| `groups-view` | Groups | Gruppi | the view outside the stages where each group sets what its families inherit (contrast scale, formula, export) and families ticked across groups become an export group: the place of the cases outside Magma (person, 2026-11-27) | a group; a stage; the side page Gruppo of 2026-11-26, dropped | (root of the flow) | | family-group, export-group | `src/features/groups/`, `#/groups` (alias `#/colors/groups`, the Groups page it was) |
| `variant` | variant | variante | the colour choice of a component; the `variant.*` families are what those values paint with: one concept, declared homonym | | | | family | `variant` prop, `variant.*` families |

## Hierarchy checked on instances

- `tone.neutral` exists only inside the config (`colors[]`) and vanishes with it: preset contains family.
- `variant.primary` points at `brand.maggioli` and outlives a change of it: family refers to family (alias).
- `editorial` names `bisque` without containing it: theme refers to family.
- `--magma-band` lies on any ground and outlives it: band refers to ink, ground is a condition, not a parent.
- A candidate has one parent per instance (an exception, or the start of a theme from a brand colour): two possible parents for the type, never two at once. Proposed until the studio holds candidates.
- `v1` is built-in and has twenty steps (`default-color.json`): built-in does not mean Magma-compatible. Compatibility is the number of steps alone, read from semantic `scaleSteps`; a scale no family uses changes nothing.
- Edges marked (proposed) have no source in the data yet: scene in stage, ground in condition, exception in preset, component-state in exception.

## Retired names and the interface today

balances / bilanciamenti; configuration / configurazione (as a name of the whole); known offender's
Italian "eccezione nota"; "Famiglie di stato"; "Livelli di luminosità"; "livello" for the
Start sections; "proposta"; the pages Palette, "Contrast scales" and "Semantic surface" /
"Superficie semantica" (the stage Colours, the page Scale and the stage Weights, #1403), and with
them "Status families" and "Lightness levels"; the "Start" page (it is the introduction,
2026-11-27); the page "Diffs" / "Differenze" and the menu "Config" / "Configurazione" (the changes
and the exit of the bar, 2026-11-27); the pages "Themes" and "Contrast check" / "Verifica del
contrasto" of the Colors section, and the section itself (the stage Themes and the full review,
#1404).

Until the redesign of the studio (`studio.object-model.md`) is whole, what it has not reached yet
keeps the name it has today: the sections Theme / Tema and Behavior / Regole. The redesign brings
them to the names of this register, decided on 2026-11-20 (person); the full review brought the
accepted pair to "coppia accettata" (#1404).
