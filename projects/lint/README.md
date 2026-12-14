# lint

The consumer lint of Magma: the ESLint and Stylelint rules that check a project's code
against the installed version of Magma, and the core they share, which reads the data of that
version. It is not published on its own: the stencil build compiles it into
`@maggioli-design-system/magma` (`dist/lint`, by `projects/stencil/scripts/build-lint.ts`),
which exports it:

| Export of `@maggioli-design-system/magma` | What |
| --- | --- |
| `./eslint` | the ESLint plugin, with `configs.recommended` and `configs.strict` |
| `./stylelint` | the Stylelint plugins |
| `./stylelint/recommended`, `./stylelint/strict` | the Stylelint presets |
| `./lint` | the core, for tools that run the same checks |

So the rules arrive with the components, at the same version, with nothing for a project to
install or keep aligned. How a project sets them up is in the consumer guide,
[`docs/agents/lint.md`](../../docs/agents/lint.md), shipped in the packages as `agents/lint.md`;
the packages' `AGENTS.md` sets them up at bootstrap. The MCP server of magma is one of the
tools that run the same checks: [`projects/mcp`](../mcp/README.md) reads the data through the
core and runs the rules for `check_markup`, through these same exports.

## Architecture

One core reads the data of the version installed in the project; the ESLint and Stylelint rules
sit on it, and the MCP server reads both through the exports of magma; the generator of the
Claude plugin reads the core the same way, for the table need -> component of the skill `ui`.
The stencil build compiles the whole project into magma, so the rules always match the components.

```mermaid
flowchart LR
  WC["stencil<br/>package magma: documentation.json"]
  DT["design-tokens<br/>dist/dtcg"]
  ST["styles<br/>consumption.json, dist/dtcg"]
  subgraph lint["lint<br/>compiled into magma as dist/lint by build-lint.ts"]
    CORE["src/core<br/>data, element, checks, colors, patterns, usage"]
    ESL["src/eslint<br/>rules, one adapter per parser"]
    STY["src/stylelint<br/>rules, presets"]
    CORE --> ESL
    CORE --> STY
  end
  MCP["mcp<br/>the tools read the core, check_markup runs the rules"]
  CP["claude-plugin<br/>scripts/skills.ts: the table need -> component"]
  WC & DT & ST -.-> CORE
  CORE -->|"./lint"| MCP
  CORE -->|"./lint: parseWhenToUse, answersOf, readPatternDir"| CP
  ESL -->|"./eslint"| MCP
  STY -->|"./stylelint/*"| MCP
  ESL -.->|"magma/eslint"| PE(["ESLint of the project"])
  STY -.->|"magma/stylelint"| PS(["Stylelint of the project"])
  class MCP,CP ai
  class DT,ST visual
  class WC components
  class CORE,ESL,STY,PE,PS tooling
  class lint area
  classDef ai fill:#efe5ff,stroke:#8250df,color:#3e1f79
  classDef assets fill:#fff1d6,stroke:#bf8700,color:#5c3d00
  classDef visual fill:#dcf5ec,stroke:#1a7f64,color:#0b4a3a
  classDef components fill:#ddf0ff,stroke:#0969da,color:#0a3069
  classDef tooling fill:#eceff3,stroke:#57606a,color:#24292f
  classDef outside fill:#ffffff,stroke:#8c959f,color:#24292f
  classDef area fill:none,stroke:#8c959f
```

Rectangles: this repository; rounded boxes: outside it. Solid arrows: inside the repository;
dashed: where the package is installed. Labels: the file, export or command that crosses.
Colours: purple ai, amber assets, teal visual, blue components, grey tooling, white outside
([convention](../../docs/ARCHITECTURE.md#diagrams-of-the-projects)).

## Layout

| Folder | What |
| --- | --- |
| `src/core/data.ts` | the data of the installed version: props and values from `documentation.json`, raw palette steps, the custom properties of the tokens and the relations of the rhythm from the DTCG of design-tokens, colour utilities, the spacing multiplier and the spacing utilities from the consumption map of styles |
| `src/core/element.ts` | the element the template rules check, whatever the template language |
| `src/core/checks.ts` | one check per template rule, pure |
| `src/core/colors.ts` | the colour literals of a CSS value |
| `src/core/agents.ts` | the markers of the Magma block the install guides write into a consumer's agent file, which `check_setup` of the MCP server finds (#1524) |
| `src/core/patterns.ts` | the patterns (#1174) and the domains of the design language (#1196): reading a pattern or a product layer, the checks of its format, cases, carriers, links and layer, the case for a situation, the sections written from the frontmatter ([`docs/PATTERNS.md`](../../docs/PATTERNS.md)) |
| `src/core/usage.ts` | the need and the place of a component (#1579): its usage files `4. When to use.md` and `5. Placement context.md` read as data, the answers of a `Not for` line, the rules a line cites, the places the patterns give the component; read by the stencil build, which ships and checks the files, and by the MCP server |
| `src/eslint/adapters.ts` | one adapter per parser: HTML (`@html-eslint/parser`), JSX, Angular templates (`@angular-eslint/template-parser`) |
| `src/eslint/index.ts` | the ESLint rules and presets |
| `src/stylelint/` | the Stylelint rules and presets |

The data is never a list written by hand. Inside magma, the core reads the
`documentation.json` beside it (`dist/documentation.json`) and resolves design-tokens and
styles from where magma is installed, so a rule always checks against the release it ships
in; `settings.magma` points elsewhere.

## Where each answer comes from

The rules answer what an agent would otherwise guess, so they must not guess either. Wherever
the code has to choose (a spelling, a default, the forms of input a check accepts), the choice
is read from the source that decides it: the guide the check enforces, the installed data, the
upstream package that does the work, the specification. Each choice and its source is written
below and next to the code. An input the source does not cover answers that it is unknown (no
match, no value, an error that says why), never a default that looks right. A new rule adds its
line here, and its test runs on the real data or on the guide it enforces, not only on fixtures
picked by hand. The tools of the MCP server, which answer from this core, have their lines in
[`projects/mcp/README.md`](../mcp/README.md).

- **A generic way forward** (`stepper-forward-named`): the rule enforces the placement context
  of `mds-stepper-bar` (its `5. Placement context.md`, "named after the step it leads to", "not
  Avanti"), so it sees a file, not an element: it reports only in a file that holds an
  `mds-stepper-bar`, at the end of the file (`Program:exit`), wherever the stepper stands. A
  label is generic when, lowercased and stripped of the punctuation around it, it is one of the
  words for "next" in the four languages Magma ships its own strings in (it, en, es, el: the
  `locale.*.json` files of the components); the guide names them. Any other label may name a
  step, so it passes: the rule does not guess which button moves forward.
- **Where a rule looks** (`no-internal-tokens`, `no-raw-palette-classes`): everywhere a
  project writes the thing it checks, with the stack Magma ships, not only the first form that
  comes to mind. A custom property is written in an inline style, in a framework binding, in a
  Tailwind class (an arbitrary property or value, behind variants and `!`, read with
  `utilityOf` like the palette classes) and in `@apply`; the tests cover each form on each
  parser. The forms a class is written in, and what in each is a class, are those of the
  codemod, which migrates the same classes (`projects/codemod/src/surfaces`), and both rules
  read them all: the static `class`; every string literal of a JSX `className` or `class`
  expression, so the arguments and object keys of `clsx()` and `classnames()`, both branches
  of a ternary and a `||` fallback (`react.ts`), and every template literal by its fixed parts
  (the codemod reports one with `${}` instead of rewriting it); the key of an Angular
  `[class.x]` and the quoted strings of `[ngClass]`, `[class]` and `[attr.class]`, matched
  with the expression of `angular.ts`; the classes of `@apply` (`css.ts`). As in the codemod,
  a string compared in a condition is read too (it is reported only when it is itself a class
  the rule rejects) and an unquoted `[ngClass]` key is not (a single word, never such a
  class). The palette check of `@apply` is a Stylelint rule named as the ESLint one, as
  `no-internal-tokens` is, not a case of `no-raw-color`: the codemod migrates the palette
  classes of `@apply` as those of markup
  (`projects/codemod/fixtures/css/apply-semantic-utility-classes`), to a role class, the fix
  `no-raw-palette-classes` gives and `no-raw-color` (a colour literal, fixed with
  `rgb(var(--magma-*))`) does not; one name also keeps one switch for one finding. Of
  `inline-templates.ts`, the inline `template` of an Angular component is read through the
  inline-template processor of angular-eslint (`agents/lint.md`); HTML written as a string in
  a script (`el.innerHTML`) is not, since ESLint parses a script with a script parser, which
  sees that HTML as a string.
- **The relations of the rhythm** (`rhythm-relations`, `loadRhythm`, #1630): the relations
  and their steps are read from the installed tokens, never listed. A relation is a token of
  `magma.rhythm` in the DTCG base set of design-tokens whose id is a key of the spacing
  namespace in the consumption map of styles (`spacing.keys`: the bridge `--spacing-<id>`, so
  `gap-<id>` is a class, the carrier `rhythm.md` writes). Its step is the length of its value,
  the alias followed to its dimension, over the spacing multiplier of the map
  (`spacing.value`): the number of the numeric class of the same length, `{size.300}` is
  `gap-300`. A rem meets a px at the CSS initial root font size, 16px, which Magma never
  overrides (as `projects/styles/scripts/properties.ts` folds them); a value in another unit
  has no step and its relation is left out, never guessed. What a relation is for is its
  `$description`, which `role.json` writes `rhythm/<id>: <what it is for> (<its class>).`;
  another form is kept whole. The utilities read are the roots of `spacing.utilities` in the
  map that set a gap, the space between children or a padding, where the rhythm writes its
  relations (`gap-<id>`, `p-inset`, `py-between-sections` in the previews); left out the
  margins (the maintainer's choice of 2026-11-30), a negative root, which bleeds, and
  `scroll-p*`, where a scroll stops. A step some relations take names them, each with what it
  is for, since the step cannot tell them apart; any other step names the ladder, since
  `ladder-only` admits "No other value"; `0`, a key and an arbitrary value are no step. The
  message, the steps off the ladder, the utilities and the severities (a warning in
  `recommended`, the previews held through `strict`) are the maintainer's choices of
  2026-11-30. The tests run on fixtures cut from the built data and, when it is built, on the
  data itself: every relation of `magma.rhythm` has a step, equal to the `size` its alias
  names, and a meaning.
- **The patterns** (`src/core/patterns.ts`, which `get_pattern` of the MCP server answers from):
  the format is [`docs/PATTERNS.md`](../../docs/PATTERNS.md), decided on #1174. A case holds for
  a combination when every variable it gives has that value (a list, any of its values) and a
  variable it leaves out means any value, except `decision`, which means `none`, as the cases
  were written; a question that leaves `decision` out means `none` too, for the same reason.
  What answers a combination is its case; with none, its first gap; else its first
  not-applicable entry, since two reasons for the same "not applicable" make no difference to
  the agent. With some variables unknown, `get_pattern` returns the cases still possible and the
  variables that tell them apart (a variable is missing when, the others equal, two of its
  values lead to a different answer), never a guess among them. A product layer is read from
  `magma/patterns/` of the project, the folder decided on #1174, and applied only when it holds
  to the rules of a layer (`projectErrors`); otherwise the answer is the Magma default. The
  files are read one by one, so a file that does not parse is named and the others answer; of
  two layers of one pattern the first by file name is applied, as the folder lists it; a pattern
  of the product under an id Magma has is reported and never replaces Magma's, since Magma's id
  is the contract the products cite. A pattern of the product's own is held to the format, the
  cases and the components, not to the lint rules (its lint may have rules of its own) nor to
  the generated body (the generator does not ship). A candidate is a gap: Magma knows the need
  and has no default. The preview of a case (#1186) is the file `previews/<pattern>/<case>.html`
  beside the patterns, matched by its path only, so a renamed case moves its file and the check
  says so. More examples of a case are `<case>.<n>.html` from 2, with no gap (the choice of the
  maintainer on #1221, beside the first rather than in a folder of their own, so the folder of a
  pattern stays one level). Only Magma's cases have previews: a product layer adds situations,
  never a case to show. What `get_pattern` makes of them (the search by need, the errors of a
  layer, the stage and the images of an answer) is in
  [`projects/mcp/README.md`](../mcp/README.md).
  The parts of a case (#1396) are its `use`, `{ role, use }` in the order of its preview, held
  against the components the preview shows outside the elements marked `data-stage` (with
  `data-stage="frame"`, the element only)
  (`previewUseErrors`, on the tree @html-eslint/parser gives, which `check.patterns` passes in
  so the core needs no parser). Two parts are the same when their tag and the attributes the
  case decides are; what an attribute is to a case (`attributeKind`) is read from its type in
  `documentation.json`, the maintainer's choice on #1396: a closed set of values, a number, a
  boolean the component never changes itself (Stencil's `mutable` false) and the global `slot`,
  `role`, `tabindex`, `autofocus` are the case's, written as they are, or as `<what decides it>`
  when the application chooses the value (the number of pages: the same type holds a decision,
  `duration=0`, and a datum, so the form of the entry says which); a prop of free text, `title`, `lang`, `dir`
  are the application's text, written `<what it holds>`; `id`, `name`, `value` its wiring; a
  mutable boolean and `hidden` a state the stage sets; `class`, `style`, `data-*` the stage's.
  ARIA attributes follow the value types of WAI-ARIA 1.2, "Definitions of States and
  Properties": a state is a state, a string is text, an ID reference is wiring, the rest is
  the case's. An attribute the release does not know is text, and the lint of the previews
  names it.
- **The domains of the design language** (`kind: design-language`, `src/core/patterns.ts`,
  #1196; `foundation` in magma 2.11 and before, #1253): the domains decided on #1189, in the
  same format, so they are listed, searched and answered as the patterns are, first in the list
  as the rail of the docs site puts Foundation, which holds the design language, before Building
  blocks and Patterns. The kind is named after what the files are, not after the Foundation item
  of the docs site, the umbrella that holds them as one of its groups. `serves` takes the four
  principles of the docs site's Principles page, the principles behind every decision of Magma,
  each of which names the one it serves. A carrier is read from its form, as a `use` is (the
  choice of the maintainer on #1196): `mds-*` a component and its attributes, checked as a
  `use`; `--*` a custom property, which exists when the consumption map of styles lists it as a
  token or as the theme name a token publishes, when the DTCG data of design-tokens has it as a
  token that is not internal or as a `cssOnly` entry of a group (a role no Tailwind theme variable publishes, `--magma-width-page`, `--magma-width-dialog`:
  `loadTokenNames`), or when a component documents it as public; `magma/*` a rule of the lint; any other name a class, which exists when it is a
  Magma utility of the consumption map or `<utility>-<key>` of a namespace and a token or a
  keyword of it, as `explain_class` reads a class (`loadThemeNames` of `src/core/data.ts`). A
  planned carrier must not exist yet, as a planned lint rule; the release that has it makes the
  check ask to move it, so the files follow the carriers as they are built. A pattern cites a
  domain by a rule or by a case, `{ id, from: rhythm }`, since the relations of a domain are its
  rules too; a domain gives a case and a rule the same id never, or one citation would name
  both. A relation of a domain has a preview as a case of a pattern does, and a rule of its own
  may have one too, `previews/<domain>/<rule>.html` (the choice of the maintainer on #1221), never
  a rule it cites, which its own domain shows (what the tools answer of them:
  [`projects/mcp/README.md`](../mcp/README.md)).
- **The building blocks** (`kind: block`, `src/core/patterns.ts`, #1210): a section of a page
  that comes back in two patterns or more, the threshold of the docs site (`plan/DIRECTION.md`,
  "Building blocks section"), with `regions` in place of cases, as decided on #1174 (the page
  header as cases would be eight near copies). A region shows for a combination when every
  variable of its `when` has one of its values, as a case reads them, a `when` left out
  meaning every combination; `decision` means nothing special here, since a block has no case
  to leave it out of. With some variables unknown, `get_pattern` answers the regions that show
  whatever their values and, in `candidates`, those that show for some of them only, with the
  variables of their `when` still to know: what the agent can lay out now, and what it must
  ask. The coverage asks every combination to show a required region, what makes the section
  the block. `used-by` names patterns that are defined (a candidate has no case to use the
  block in) and name the block among their `related`, so the two sides are checked against
  each other. A situation of a block gives a value of every variable, since there is no case
  to name; the regions it shows are computed for the generated table. The rules of the domains
  a block cites in `always-true` come with the regions, as with a case. The preview of a
  situation (`previews/<block>/<situation>.html`, 2026-11-03) is held against the regions its
  values show (#1396): every component outside `data-stage` named by the `use` of one of them,
  each required one shown; a region that is not required shows when there is something to put
  in it, and its `use` lists alternatives, so neither all of them nor their order is asked.
- **The need and the place** (`src/core/usage.ts`, epic #1579): the format is
  [`projects/stencil/SPEC.md`](../stencil/SPEC.md), "Per-component usage docs", decided on the
  pilot #1580. A `Not for` line splits at its first `: `, as SPEC.md writes it: the need before,
  the candidates after. An answer is inline code after the colon that is a component of the
  release (`documentation.json`), a pattern of `docs/agents/patterns/` by its current id, or
  `gap`; any other code (`href`, `type="radio"`) is no answer, and an old id of a renamed pattern
  is none either, since the id is the contract the files cite. A citation is `pattern/id` in
  inline code, the short form `parseRuleRef` reads, never an icon slug (`mdi/...`); it names a
  rule of the pattern's own (never one it cites, which its own pattern names), a case, or a
  region of a building block. The places of a component are the cases whose `use` writes its tag,
  and the regions whose `use` does, by pattern id then in the order of the file; the domains of
  the design language are left out, their relations being rules that a file cites and
  `rulesOfComponent` gives. The parser reports the shape and nothing it cannot see; what needs
  the data of the release (an answer that does not exist, reciprocity) is the check of the stencil
  build, `scripts/usage-docs-lib.ts`.
- **The layouts** (`kind: layout`, `src/core/patterns.ts`, #1624): the arrangement of a whole
  view, read as a block (`hasRegions`) with four differences, the format of
  [`docs/PATTERNS.md`](../../docs/PATTERNS.md), "A layout". The variable `room` (`ROOM`,
  `wide` and `narrow`) is required, since a narrow window is a requirement of every product
  (`widths`, `reflow`: WCAG 2.2, 1.4.10, 320 CSS px); a region never names it in `when` and says
  instead what it becomes there (`narrow.becomes`, one of `NARROW_FORMS`: the forms #1624 lists
  and the two of the narrow workspace the maintainer chose on 2026-12-02); `regionsFor` gives
  each region in the form the room asks (`regionInRoom`), so the preview of a narrow situation is
  held against the narrow uses. A decided layout gives every region its narrow form and a
  situation with `room: narrow`. `fits` takes the words the usage files of #1579 use for the kind
  of work (`LAYOUT_FITS`), and `used-by` one pattern or layout at least (`LAYOUT_USED_BY`), a
  view not being a section that comes back.
- **What a rule says about itself** (the documentation site reads it from the installed
  package, magma-design-system/docs#1): the same fields on both plugins, a description and the
  URL of its section of `agents/lint.md` (an ESLint rule in `meta.docs`, a Stylelint rule in
  its `meta`, which Stylelint gives no description field). A link a shipped file prints points
  at the release it ships in, the tag `magma@<version>` (`lintGuideUrl`), so an older project
  reads the rule it runs; only the sources, which belong to no release, link `main`. The tests
  hold every rule to a description, its URL and an existing heading of the guide.

## Tests

```bash
nx run lint:test
```

The tests run on fixtures cut from the real data (`test/fixtures`: a few components of
`documentation.json`, a few palette tokens, the colour utilities), so they need no build of
the other projects: every template rule on HTML, JSX and Angular templates through ESLint's
`RuleTester`, the CSS rules through Stylelint, the patterns core on the patterns Magma ships,
the usage core on the usage files 4 and 5 the components have (`test/usage.test.ts`).
The tests of the MCP server read the same data from here, so a change to it runs both
([`projects/mcp/README.md`](../mcp/README.md), "Tests"). The `consumer-lint` job of the
stencil workflow runs them, on the `lint:build` of the same run; the stencil pipeline builds
the package with the lint inside.

## Adding a rule

1. Write the check: a template rule in `src/core/checks.ts` on the element of
   `src/core/element.ts`, a CSS rule in `src/stylelint/`. Read what it needs from the
   installed data (`src/core/data.ts`), not from a list.
2. Register it in `src/eslint/index.ts` or `src/stylelint/index.ts`, with a one-sentence
   description (`createRule`, `metaOf`: the documentation site prints it), and in the
   presets: `recommended` makes what is broken or not accessible an error and token
   discipline a warning, `strict` makes everything an error.
3. Test it on every parser it supports, valid and invalid cases.
4. Document it in [`docs/agents/lint.md`](../../docs/agents/lint.md), with an INCORRECT and a
   CORRECT example, and check that the guides' own examples pass it: the strict preset run
   on every `html` and `css` block of the usage docs reports nothing outside the INCORRECT
   halves.
