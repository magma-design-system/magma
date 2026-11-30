---
name: when-and-where
description: Write the files 4 and 5 of epic #1579 (the need, the place) for a family of components: research with a source per line, reference images one component at a time, a pull request into the epic. Resumes from the first step not done. Use to start, continue or check a family of the epic.
argument-hint: [a family, a category of docs/COMPONENTS.md]
---

# When to use and where to place: a family of components

The family: $ARGUMENTS. Empty, start from step 0 and propose one.

Epic #1579 gives every component two usage files, read where an agent makes its choice:
`4. When to use.md` (the needs it answers, and the near needs another answers) and
`5. Placement context.md` (where it goes, what sits around it, what it holds, on a narrow screen).
This skill is the method. The format is in `projects/stencil/SPEC.md`, "Per-component usage docs";
the examples are the pilot's five components (`mds-stepper-bar`, `mds-chip`, `mds-filter`,
`mds-tab`, `mds-modal`, issue #1580, pull request #1611). Until the epic lands in `main`, both
live on the branch of the epic: `git show <epic branch>:<path>`.

Work with the maintainer one decision at a time: research first, a source on every line, the
choices the sources leave open asked as multiple choice with the recommended option first. A
source that contradicts a decision Magma took becomes a question, never an automatic change.
Talk in the maintainer's language; the files, the issues and the pull requests are in English,
ASCII only.

## Where things are

| What | Where |
| --- | --- |
| The epic, its parts, its branch | `nx run magma:epic.status --epic=1579` |
| A family's dossier: state, drafts, sources, open choices | `.claude/research/<family>.md`; the pilot's is `when-to-use-pilot.md` |
| The reference images of a component, and their reading | `.claude/research/shots/<tag>/`, `.claude/research/<tag>-images.md` |
| The eval suite of the component choice | `projects/claude-plugin/evals/` (#1617) |

`.claude/research/` is git-ignored and lives in the main checkout only, never in a worktree:
read and write it there (the folder above `git rev-parse --path-format=absolute --git-common-dir`).

## The state table

Every family dossier opens with it, one row per component, and the skill updates it at the end of
every step, before answering the maintainer. A new conversation reads it to know where to resume.

```markdown
| Component | Research | Images | Applied | Choices | Files |
| --- | --- | --- | --- | --- | --- |
| `mds-badge` | 2026-11-30 | 14 read | 2026-12-01 | 1 open | - |
```

`-` is a step not started; a date is a step done; Choices counts the open ones, `decided` when
none is left; Files is `PR #<n>`, then `merged`.

## 0. Where things stand

1. Show the state of the epic as `nx run magma:epic.status --epic=1579` prints it.
2. List the dossiers of `.claude/research/` that open with a state table, each with its rows.
3. Resume the family in progress from its first step not done, saying which step and why. With
   no family in progress, go to step 1.

## 1. The family

A family is a category of `docs/COMPONENTS.md`, "Categories". Propose one, with a table per
family: its components still without the two files (`git ls-tree -r --name-only <epic branch>
projects/stencil/src/components | grep 'usage/4\.'`); how many `Not for` lines of the files
already written name them (until they have their own, `check.usage-docs` cannot check that the
need is reciprocal); the wrong choices measured (the eval suite, the issues of the products,
`prd-*`). Recommend one and wait for the choice. A part of a compound, or a component used
internally, gets no files of its own: its parent's speak for it. Create the dossier with its
state table.

**The look-alikes.** List the components, in the family or outside it, whose intent looks the
same: often one has a function the other lacks, or carries another kind of information
(`mds-chip` can be selected and deselected and holds metadata specific to the domain of the
record; `mds-label` holds the transversal, general kind). Ask the maintainer how they tell each
pair apart, write their answer in the dossier as `[Magma]`, and give the pairs to the research.

## 2. Research

1. **Through subagents**, one per component or two, in parallel. Give each the component's API
   (`readme.md`, `usage/1-3`), the decisions already taken (the `Not for` lines that name it, the
   patterns that use it, its open issues) and the sources to read: Carbon, GOV.UK, Atlassian,
   Fluent 2, Polaris, SAP Fiori, Spectrum, Nielsen Norman Group, government design systems.
   Material 3 pages are drawn by JavaScript and cannot be fetched; its older docs can. Ask for
   the needs and the near needs, the places, each with its source URL, and for each pair of
   look-alikes the criterion the sources use to tell them apart.
2. **The dossier**, per component, in two parts: the need (file 4) and the place (file 5). For
   each: what it is in Magma, the draft in English, the sources of each line with a legend
   (`[C]` Carbon, `[G]` GOV.UK, ..., `[Magma]` a decision taken here, `[me]` knowledge with no
   source read), the choices left to the maintainer. On top, a short summary.
3. **What goes where.** The need lines of a Description move to file 4: the Description keeps
   what the component is and how it behaves. Sizes are roles or token steps, never px; a rule of
   the design language is named by its id (`actions/order`), never rewritten. A behaviour the
   component lacks is an issue on the component, not a line. Flag the same name meaning another
   concept elsewhere (a Material suggestion chip is a button in Magma).
4. **Tell the look-alikes apart in both files 4**: the criterion (the function one adds, the
   kind of information, the place) is written in a `Use it for` line of each and in a `Not for`
   line of each naming the other, so an agent that reaches either one is sent to the right one.
5. Show the summary, then one component at a time, and update the state table.

## 3. Reference images

The maintainer collects images of other products, models done well, in
`.claude/research/shots/<tag>/`. One component at a time:

1. **Read only that component**: the view and the region it sits in, its container, its width
   and orientation, what sits around it as position, what it holds, how many, the narrow screen,
   the need it serves. The rest of the page is context and is never judged: no remark on its
   buttons, forms or text.
2. **Classify each finding** against the drafts: confirms, contradicts, or a new case; flag an
   image where the same name is another concept, and for a pair of look-alikes say which one the
   image shows and by which criterion.
3. **Write `<tag>-images.md`**, as `modal-images.md`: what the images show and what counts, a
   short summary, example by example, then the changes to the drafts of files 4 and 5.
4. The maintainer confirms; apply the changes to the dossier; decide the open choices with them,
   one at a time, a look shown rendered before it is kept. Update the state table.

## 4. The files

When every component of the family has its choices decided:

1. **The part**: a sub-issue of #1579 for the family (`gh api -X POST
   repos/magma-design-system/magma/issues/1579/sub_issues -F sub_issue_id=<id>`, the id from
   `gh api repos/magma-design-system/magma/issues/<n> -q .id`); its branch with `gh issue
   develop <n> --base <epic branch>`, in a worktree of its own, never switching the branch of the
   main checkout.
2. **Write** the two files of each component, and take the need lines out of its Description.
3. **Build and regenerate**: `nx run stencil:build`, then `cd projects/claude-plugin && npm run
   build` (the table need -> component of the skill `ui` reads the files 4; `nx run
   claude-plugin:check` fails on skills out of date).
4. **Check**: `nx run stencil:check.usage-docs` (the format, every answer exists, the
   reciprocity of each `Not for` naming a component that has its file 4),
   `nx run claude-plugin:check`, the tests of what changed, `npm run lint`, then
   `/magma-dev:context-review`.
5. **The pull request** into the branch of the epic, its body as #1611: what changes, what to
   confirm, the checks as a table, and "Sources of each line" - the legend, the main pages, a
   table `Line | Sources` per component, images included. Merged only on the maintainer's
   "ok #<n>", once the branch of the epic has taken `main`. The state table gets `PR #<n>`, then
   `merged`.

## 5. The measure, if the maintainer wants it

Add to the eval suite the cases the image readings found (a screen in words, no component
named), and compare the build before and after the files. Every run is a `claude -p` on the
login of the `claude` command: run `claude auth status` first and go on only on the account the
maintainer named for evals; give the planned runs and their cost first.

## What the method learns

A step that teaches something this file lacks (a check, a trap, a better order) changes this
file in a pull request into `main`, so the next family starts from it.
