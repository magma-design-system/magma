# A change of a file of a level: the method

Read by the children of `design` for `change`: a case, a rule, a region, an open choice or the
id of a domain, a layout, a block or a pattern. The format and the commands are in
`docs/PATTERNS.md`. Without an id, run `npx nx run stencil:list.patterns -- --kind <kind>` and ask
which one.

## 1. Why it is so

Read `docs/agents/patterns/<id>.md`. Before changing anything, show the maintainer the rows of
`## Decisions` behind the part to change (the date, the decision, the why), and the cases, rules
or choices of other files that cite it (`grep -n "<id>" docs/agents/patterns/*.md`). This is the
check of `conflicts.md` on the change; launched by name, run the rest of it now.

## 2. For every product, or for one

Ask, as a multiple choice:

- **the default, for every product** (recommended when the reason holds everywhere): the change
  goes in this file;
- **a choice of one product**: it goes in the layer of that product, in its own repository
  (`magma/patterns/<id>.md`, with `extends: magma:<id>`); a layer narrows the open choices and
  adds situations of its domain, nothing else. Write it only if the maintainer points to that
  repository; check it with `npx nx run stencil:check.patterns -- --layer <its folder>`.

A change to an "Always true" rule is never a product's: say that it holds in every product, that
`pr-risk` raises the review level of the pull request to contract, and ask for an explicit yes.
The child says what else binds every product in its kind.

## 3. The change

- On a branch of its own, off `main` (`docs/WORKFLOW.md`).
- **A change of the components**: when the change swaps the components of a case or of a
  region, or replaces or overwrites a file, follow the checks of `new.md`, step 2 (the
  components that hold the role) before writing it, point 4 included: what the change makes
  redundant is deprecated in its favour or overwritten, and a component the change needs and
  Magma lacks comes as a proposal attached to it (point 3, "a new component": its API and a
  rendered prototype).
- **A rename**: the new id, the old one kept in `aliases` (an id is a contract the agents of the
  products cite); every reference updated, since the check fails on an old id.
- **A removed case, rule, region or open choice**: say which product layers or files cite it;
  `pr-risk` reports it.
- Edit the frontmatter, never the generated sections (Cases, Regions, Always true, Open choices,
  Situations): `npx nx run stencil:generate.pattern -- --sync` writes them.
- **Seen before it is kept** (the maintainer's rule, 2026-11-23): before the change is written,
  show the case, the region or the rule as it is and as the change proposes it, rendered side by
  side on the build (draft previews in `.claude/previews/<id>/`, served live by
  `npx nx run mcp:serve.previews`, the page of `render_preview`). A correction goes into the
  proposal and is shown again. A change with nothing to show (an id, a keyword, a source in
  `## Decisions`) says so instead.
- A decision the sources do not settle: a multiple-choice question, recommended option first,
  its options rendered side by side.
- Add a row to `## Decisions`: the date, the decision, why; from a line of the register, its date
  and the maintainer's words.

## 4. The previews

A case or a situation added or changed needs its preview again, and its `use` the parts of that
preview with their role, in its order (#1396, `docs/PATTERNS.md`, "The parts of a case"); a
preview changed by hand changes its `use` too, or `check.patterns` fails. A renamed case moves
its file (`docs/agents/patterns/previews/<id>/<case>.html`): follow `preview.md` for those cases.

## 5. The check and the pull request

```bash
npx nx run stencil:build
npx nx run stencil:check.patterns
npx nx run stencil:check.usage-docs
npx nx run stencil:check.pr-risk
```

The build makes the images of the previews again (#1243): a preview added, changed or moved by a
renamed case has its images only after it, and `check.patterns` fails on one without them.

Then commit (`feat(magma): ...` for a new rule or case, `fix(magma): ...` for a wrong one; ASCII
only), check `origin/main` in its own step and merge it if it moved, push the branch and open a
pull request into `main` with the decisions. Never merge it on your own initiative. The lines of
the register it writes now name it (`register.md`).
