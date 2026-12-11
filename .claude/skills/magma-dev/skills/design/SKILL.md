---
name: design
description: Design a view, a flow or a rule for Magma or a product of this repository - each statement of the maintainer sorted by level, checked against what is decided, asked, recorded in the register, built piece by piece. Use to design, rework or correct a view, a layout, a block, a pattern or a rule.
argument-hint: <what to design, and the references>
---

# Design, from the maintainer's words to the files of each level

What arrived: $ARGUMENTS. Empty, ask what to design (a view, a flow, a rule) and for which
project, and nothing else.

One explanation of the maintainer touches several levels at once: "the stages strip under the
bar" is a layout, "the step shows its preview on the right" a block, "never tabs in a dialog" the
place of a component, "actions at the foot" the design language. This skill decides the level of
each statement first, checks it against what is decided at that level, asks what is open, records
every choice, and passes each group of statements to the skill of its level (#1625):

| Level | Skill | Writes |
| --- | --- | --- |
| A rule of the design language | `/magma-dev:design-language` | a domain, `kind: design-language` |
| A layout, the arrangement of a whole view | `/magma-dev:design-layout` | `kind: layout` |
| A building block, a section that comes back | `/magma-dev:design-block` | `kind: block` |
| A pattern, a task across components and time | `/magma-dev:design-pattern` | `kind: pattern` |

The children take `new`, `change`, `preview` and `list`; they are launched by name or read from
here, and only this entry is chosen from what the person says. What they share is written once,
in the references of this skill, and a child reads it from there:

| Reference | Read it |
| --- | --- |
| `references/levels.md` | to sort a statement: the levels, how to tell them apart, where each is written |
| `references/conflicts.md` | before anything is written: the check against what is decided, and the question it asks |
| `references/register.md` | when the maintainer chooses or corrects anything, edits a file himself, or a view ends |
| `references/views.md` | for a view: the references, the dossier, the questions, the wireframe |
| `references/pieces.md` | to build a view: piece by piece, or in one block when proven |
| `references/new.md`, `change.md`, `preview.md` | in a child: the method of a new file, a change, the previews |

The format of the files is in `docs/PATTERNS.md`; the paths above are relative to
`.claude/skills/magma-dev/skills/design/`. Talk with the maintainer in his language; the files,
the issues and the pull requests are in English, ASCII only.

## 1. What is decided already

Before reading the references, read what binds the project:

- **Magma**: the list (`npx nx run stencil:list.patterns`, or `get_pattern` with no argument),
  then the files the request touches: their `## Decisions`, `always-true`, `not-for`, and the
  rules of the domains they cite. For a component: its usage files, and its files 4 and 5 where
  epic #1579 wrote them (`references/levels.md`, "Where each level is written").
- **The project**: its object model, its docs, its glossary, its decisions log and its layer.
  For the studio: `projects/studio/studio.object-model.md`, `projects/studio/docs/`,
  `projects/studio/GLOSSARY.md`. An area with no object model gets one first (`v2:design-interview`);
  a request that adds to a flow is placed in the model first (`v2:design-reframe`).
- **The register**: the lines still waiting on the same thing (`references/register.md`).

## 2. The statements, by level, checked

Split what the maintainer said, and what each reference shows of the arrangement
(`references/views.md`), into statements. Give each its level (`references/levels.md`; a
statement that spans two is split) and check it against what step 1 found
(`references/conflicts.md`). Show the result as one table:

| What it says | Level | Against what is decided |
| --- | --- | --- |

## 3. The questions

Ask what the check left open: a statement that goes against a decision (with its source), one
that opens another road, one whose level is not clear. Two or three at a time, each a
multiple-choice question, the recommended option first with a one-line reason for each option,
its options rendered side by side when they can be seen (the maintainer's rule, 2026-11-23:
every proposal is seen before it is kept). A view collects its questions in one form, after the
inventory (`references/views.md`).

## 4. The register, at once

Every answer, every correction and every edit of the maintainer becomes a line of the register
when it is given, with its date, his words, its level and the file it goes to
(`references/register.md`). A choice that stays in the conversation does not reach the next
agent.

## 5. Each group to its level

- **A Magma level** (a domain, a layout, a block, a pattern): the child of its level, with its
  group of statements and the answers, `new` or `change`, then `preview`. The child runs the
  check of `references/conflicts.md` on what it receives.
- **A component**: its files 4 and 5 through the dossier of its family (epic #1579); its usage
  files, or an issue on its code (`references/levels.md`).
- **The product**: its layer, its model and docs, its code.
- **A view**: the wireframe (`references/views.md`), then the build, piece by piece
  (`references/pieces.md`).

With several levels touched, a subagent per level may draft in parallel, each given its group,
the answers and the files to read. The decisions stay here, with the maintainer: a subagent
cannot ask, so what it finds open comes back as a question, never as a choice it made.

## 6. At the end of a view

When a view is done (not the whole product), the lines of the register of a Magma level become
work on Magma, one pull request per destination, and each line then names its file and its pull
request (`references/register.md`, "Emptying the register"). The lines of the product stay in
its layer.
