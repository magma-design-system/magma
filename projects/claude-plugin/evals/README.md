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
person, and the Artifact tool is off. The page is never rendered: the graders read the markup,
so a choice that only the rendered page would show (a component that looks right but reads
wrong to a screen reader, a layout that breaks at a width) is outside the suite.

## Results

See [RESULTS.md](RESULTS.md): each case by model and arm, the floor, and the cost of a run on
each model, with the date and the version of Claude Code they ran on.
