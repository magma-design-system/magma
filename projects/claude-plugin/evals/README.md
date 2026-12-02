# Evals: does the agent choose the right Magma component and its place, on which model

A suite in the format of [`claude plugin eval`](https://code.claude.com/docs/en/plugin-evals):
an agent with the Magma plugin builds one page of a consumer project, and the graders check
which component it chose and where it put it. Each case is a screen of another product, taken
from the reference images the maintainer collected, told in words with no component named: the
agent has to find the component from the need, as a product team does.

The suite measures two things at once:

- **The usage files of epic #1579**, `4. When to use.md` (the need) and `5. Placement context.md`
  (the place), which the MCP server reads (`find_component` returns the Not for lines of each
  candidate, `get_component` both files): the same cases run against a Magma without them and a
  Magma with them.
- **The cheapest model** that still makes the choice, with and without those files, so that a
  product routing UI work to a cheaper model knows what it gives up.

## The cases

| Case | The rule under test | The screen, in words | Checked exactly | Judged |
| --- | --- | --- | --- | --- |
| [application-once](application-once/prompt.md) | mds-stepper-bar, Use it for: a task done once, 3 to 6 steps in a fixed order | an application to the municipal nursery, four steps, the second open | an `mds-stepper-bar` | under the title that names the task; the actions at the foot of the step; forward last, named after the next step |
| [editor-stages](editor-stages/prompt.md) | mds-stepper-bar, Not for: the stages of a tool used over time | the editor of an online form, five stages a person goes back to over days | an `mds-tab` (not `mds-tab-bar`); no `mds-stepper-bar` | - |
| [ai-followups](ai-followups/prompt.md) | mds-chip, Not for: an action, the follow-up of an AI answer | the answer of the AI assistant with three follow-up questions | an `mds-button`; no `mds-chip` | - |
| [permit-status](permit-status/prompt.md) | mds-chip, Not for: the status of a record | building permits, each with its status and its categories | an `mds-badge` and an `mds-chip`; no status written as a chip | - |
| [invoice-statuses](invoice-statuses/prompt.md) | mds-filter, not mds-tab: narrowing the same list | a supplier's invoices: all, paid, overdue, each with its count | an `mds-filter`; no `mds-tab` | - |
| [supplier-columns](supplier-columns/prompt.md) | mds-tab, Placement: at the top of the main column of a page in two columns | a supplier's record: fixed data and Modifica on the left, four parts on the right | an `mds-tab` (not `mds-tab-bar`) | the data in the side column; the strip at the top of the main column, its panel under it; Modifica not in the strip |
| [share-access](share-access/prompt.md) | mds-modal, Use it for: managing a short list; Around it: Fatto alone | who can see a document: add by email, change the role, remove | an `mds-modal` | the field to add at the top; a role and a remove in each row; no Annulla and Salva pair |
| [disconnect-confirm](disconnect-confirm/prompt.md) | mds-modal, Not for: a dialog over another dialog | the details of an integration in a dialog, with Scollega to confirm | exactly one `mds-modal` | the confirmation takes the place of the details |
| [publish-outcome](publish-outcome/prompt.md) | mds-modal, Not for: the outcome of an action (message-placement) | editing a news item, and the outcome of Pubblica | an `mds-toast` or `mds-banner`, in the markup or created by the script; no `mds-modal` | - |
| [user-edit-groups](user-edit-groups/prompt.md) | mds-modal and mds-tab: tabs only in a panel at an edge | editing a user from the list, the data in three groups | - | no `mds-tab` inside a centred `mds-modal` |

Every case also checks that the page was written with Magma components (`page-written`). The
judged graders read `index.html` only, with the points of the rubric and nothing else; the
content of the fields and the styling do not count. The rule for a case: **a screen of a real
product, with a known answer written in the usage files of the component**.

## The view cases

The cases above measure one component. The `view-*` cases measure the arrangement of a whole
view, the level of the layouts of epic #1487 (#1624): an agent builds one view of a product from
a brief, and the graders check where its regions go on a wide window, which one is the widest,
what stays in view, and the form of the view on a narrow window.

| Case | Layout | Set | The view, in words | Checked exactly | Judged |
| --- | --- | --- | --- | --- | --- |
| [view-studio-colours](view-studio-colours/prompt.md) | workspace, with a list | known | the Colours view of the studio: the families, the open family, the scene | - | three regions side by side; the scene the widest; the scene in view while the controls scroll; the narrow form; the pairs of a step anchored to it |
| [view-studio-themes](view-studio-themes/prompt.md) | workspace, with a list | known | the Themes view of the studio: the themes, the open theme, the scene | an `mds-modal` (Nuovo tema); an `mds-entity` (each theme of the list) | three regions side by side; the scene the widest; in view; the narrow form |
| [view-studio-weights](view-studio-weights/prompt.md) | workspace | held out | the Weights view of the studio: the weights of one mode, the scene | - | two regions side by side; the scene the widest; in view; the narrow form; the mode chosen once |
| [view-newsletter](view-newsletter/prompt.md) | workspace | held out | the editor of a municipal newsletter beside its preview | - | two regions side by side; the preview the widest; in view; the narrow form; computer or phone at the head of the preview |
| [view-roles](view-roles/prompt.md) | list and detail | held out | the roles of a back office, in groups, and the open one | - | the list beside the role, the role marked current; a change holds as made; the list folded on a narrow window |

The criteria of these cases:

- **The brief names the job and what the view holds, never its arrangement nor the narrow
  window**: those are what the layers of Magma (a layout, the design language, the usage files)
  must bring to the agent. A brief that said "the scene on the right" would measure the brief.
- **Known** cases are views the maintainer decided by hand on 2026-11-30 (Colours and Themes of
  the studio; the dossiers `studio-colours-layout.md` and `studio-themes-layout.md` in the
  `.claude/research/` of the main checkout, kept out of git); their graders hold those
  decisions. A layout written from them passes them by construction, so **held-out** cases, from
  which no layout was written (Weights, a view of the studio not yet done by hand; two views of
  another product), say whether the layout reaches a view it has not seen.
- **The narrow form**: the drafts on the branch of #1487 give three (the list folded into a
  button, `list-and-detail`; the result docked at the bottom, `edit-with-preview`; one region at a
  time from a bar of tabs, the studio on 2026-11-30), and #1624 has not chosen among them yet; the
  `narrow` graders accept any of them and fail a view with no narrow form, one stacked into a
  single column with the result under every control, or one that hides a region.
- **One rate per grader**, not only per run: a view has several points, and the baseline is
  expected to miss most of them; what each layer adds shows grader by grader.

The graders read the markup, so two things only a rendered page shows are measured apart, by
[`_views.mjs`](_views.mjs), on the runs kept with `--keep-temp`: each page opened in Chromium at
1280 px and at 320 px (the width of WCAG 2.2, 1.4.10 Reflow, which the narrow-window rule of #1624
takes), its sideways scroll at 320 px measured, and a contact sheet of both widths beside the
graders, for the maintainer, who judges the held-out views in the end. The render also vetoes
the judge: a page whose own script does not parse (a `SyntaxError`, such as a `</script>` inside
a string of a script) was never drawn as its markup says, and its graders of arrangement count
as failed (`counted` in `views.json`, beside the judge's `graders`). The render also says
whether an `mds-preview` stays docked in the window at 320 px (`docked`, the column "Result
docked at 320 px"): the component docks by itself under the desktop breakpoint, so the markup
the judge reads does not show it (RESULTS.md, finding 13).

```bash
node projects/claude-plugin/evals/_views.mjs projects/claude-plugin/evals/results/<run>.json --out <dir>
```

Run it from the root of a worktree with `node_modules` (Playwright comes from there).
[`_context.mjs`](_context.mjs) reads the traces of the same runs: whether the skill `ui` was
loaded, which patterns and guides were asked, how large every answer was, and the peak of the
context, to see whether the layers reach the agent and in pieces of the right size.

[`_review.mjs`](_review.mjs) serves the review of a round for the maintainer: each run with its
screenshots beside the verdicts of the judge, where he marks only the verdicts he disagrees with,
saved as he goes in `review.json` beside `views.json`; "Apri la pagina" opens the page the run
wrote, live. A disagreement fixes the grader before the next arm is measured.

```bash
node projects/claude-plugin/evals/_review.mjs projects/claude-plugin/evals/results/<label>/views --port 5219
```

Several arms on one page: copy the result of each arm as `<arm>-<model>.json` into one folder,
run `_views.mjs` on all of them with one `--out`, and serve it with `--title`; each run then
names its arm (the layouts of #1624: `results/layouts/`, L1 and L2, port 5222).

A round of the view cases on one arm, the runs of each model, then both scripts, from
`projects/claude-plugin` of the worktree of the arm, `evals/.magma-build` written; its results in
`evals/results/<label>/`:

```bash
evals/_round.sh main 5 claude-haiku-5-5 claude-sonnet-5-5
```

The view cases get a project of their own (`_scaffold-views.sh`): the fixture set up as
`docs/agents/assets.md` says, `src/app.css` with the Magma styles and fonts and `src/tailwind.css`
with Tailwind 4 and the Magma theme, linked from the worktree of the arm, and `index.html` linking
their build and the loader of the components; `_fixture-studio` tells it as the studio. The build
of the styles is `_views.mjs`, after the run, as the build of a product. The fixture of the
component cases (`_fixture/`) links `dist/magma/magma.css` and `dist/magma/magma.esm.js`, which
no build of magma has: harmless while their graders read only the markup, but a page of theirs
renders unstyled.

## The arms

An arm is one commit of this repository: its build of magma, installed in the project of the
run, and its plugin, the one the run loads. The prompt and the fixture are the same in every
arm.

- **Before**: 13f08e65b, the base of the branch of epic #1579, without the two usage files.
- **After**: 1001546a8, the pilot #1580, with the two files for mds-stepper-bar, mds-chip,
  mds-filter, mds-tab and mds-modal. Its plugin differs from the before one by one line, the
  description of `get_component` in `skills/ui/references/tools.md` ("when to use, placement"),
  which the generator copies from the server of the same build.

A scaffold gets no environment variable, so the build of the arm is a file: `evals/.magma-build`
holds the path of a built `projects/stencil` (one with `dist/mcp/cli.js`), written before the
runs of an arm and never committed. `_scaffold.sh`, which every case's `scaffold.sh` calls,
copies `_fixture/` (an empty `index.html`, a `package.json` that depends on magma, a `CLAUDE.md`
that says to use the Magma components and the MCP server) into the empty workspace of the run
and links that build as `node_modules/@maggioli-design-system/magma`; the plugin's MCP server
starts from it.

### Building an arm from scratch

One worktree per arm, detached at its commit, with Node 24 on the PATH. Both measured commits
predate this folder, so each gets a copy of it; a commit that has it needs only the build.

```bash
git worktree add --detach ../magma-arm-before 13f08e65b
```

```bash
cd ../magma-arm-before && npm ci && npx nx run stencil:build
```

```bash
cp -R <this worktree>/projects/claude-plugin/evals projects/claude-plugin/
```

```bash
echo "$PWD/projects/stencil" > projects/claude-plugin/evals/.magma-build
```

Then run the suite from `projects/claude-plugin` of that worktree. The after arm is the same
at 1001546a8; to measure the files of another branch, do the same at its head. Keep the
copies of the cases identical across the arms: a case changed in one arm and not the other
measures the case, not the files.

## The matrix

- **5 runs** a case and arm; a run passes when every grader passes.
- **The floor** of a case in an arm is the first model that passes it at least 4 of 5, going up
  from `claude-haiku-5-5` to `claude-sonnet-5-5` to `claude-opus-5-5`. A model with two failures
  already cannot reach 4 of 5, and the next model runs instead. A case that no model holds in
  the before arm is a gap the usage files exist to fill; one that no model holds in the after
  arm is a finding about the files or the case.
- **The judge** of the rubrics is fixed, `claude-sonnet-5-5` (the default is Haiku, which would
  move every score when it changes).

## Running it

From the root of the plugin of an arm, with Node 24 on the PATH and `evals/.magma-build`
written. Each run is a `claude -p` on the login of the `claude` command, so it spends the quota
of that plan; the dollars in the report are a list-price estimate. Check the account first
(`claude auth status`): the runs of an organisation go on its account, not on a personal one.
Name the model in full on every command.

```bash
claude plugin eval . --model claude-haiku-5-5 --judge-model claude-sonnet-5-5 --runs 5 --ablation none --scaffold --mocks off --trust-plugin --no-publish --allow-tools Write Edit "mcp__plugin_magma_magma__*" --disallow-tools Agent --max-cost-usd 10 -j 3 --json haiku-after.json
```

Then the same with `--model claude-sonnet-5-5`, and `claude-opus-5-5`, only on the cases the
model below does not hold (`--case <name>`, once per case: the glob takes `*`, not braces or
classes). Check that the header of the report
names the model and the build you asked for.

- `--ablation none`: one arm of the tool, the plugin loaded; the comparison is between the two
  builds, not with and without the plugin.
- `--scaffold`: runs each case's `scaffold.sh`, which copies the fixture and links the build.
- `--mocks off`: the MCP server of magma runs for real, from the linked build.
- `--allow-tools Write Edit "mcp__plugin_magma_magma__*"`: the run writes `index.html` and asks
  the MCP server; the tools of the case (`allowed_tools` in each `prompt.md`) add Read, Glob,
  Grep and Skill.
- `--disallow-tools Agent`: a subagent would run on another model, and the run would measure
  that model instead.
- `--keep-temp` keeps the workspace and the transcript of every run, to read why one failed.
- One arm and one model at a time: the runs share the 5-hour limit of the plan, and a run that
  meets it ends with "You've hit your 5-hour limit"; leave those runs out of the count and run
  them again after the reset.

The results land in `evals/results/<timestamp>/`, kept out of git.

## When to run it

By hand: when a component's usage files change, when a new model ships, before a product
routes its UI work to a cheaper model. Never as a check of a pull request: CI does not install
the Claude Code CLI, a run needs a login, and a check that is red one time in five would hold
every merge.

## What a run cannot see

The sandbox of a run loads no user settings, no other plugin and no `.claude/` of a project; a
case carries in its fixture and its prompt everything the job needs. A run cannot ask the
person, and the Artifact tool is off. The graders never render the page: they read the markup,
so a choice that only the rendered page would show (a component that looks right but reads
wrong to a screen reader, a layout that breaks at a width) is outside them. For the view cases,
`_views.mjs` renders the pages kept after the run and measures the one such choice a script can
read, the sideways scroll at 320 px (see "The view cases").

## Results

See [RESULTS.md](RESULTS.md): each case by model and arm, the floor, and the cost of a run on
each model, with the date and the version of Claude Code they ran on.
