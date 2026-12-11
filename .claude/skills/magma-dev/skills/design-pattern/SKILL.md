---
name: design-pattern
description: The patterns of Magma (kind pattern, a task across components and time) - new, change, preview, list - with what differs from the other levels; a candidate turned into a pattern. A child of /magma-dev:design, launched by name or read by it.
argument-hint: new <the need, in one sentence> | change <id> [what] | preview <id> [case] | list [group] [status] [not validated]
disable-model-invocation: true
---

# The patterns

What arrived: $ARGUMENTS. The first word picks the work: `new`, `change`, `preview` or `list`;
without it, ask which, with the need or the id.

A child of `/magma-dev:design`: the method is in its references
(`.claude/skills/magma-dev/skills/design/references/`, below `design/references/`), and this file
holds only what differs for a pattern. Read from `design`, it receives a group of statements
already checked; launched by name, first run the check of `design/references/conflicts.md` on
what the maintainer said, and record his choices in the register
(`design/references/register.md`).

## The level

A pattern is the solution to a task that spans components and time: where a message goes, when
to ask before acting, what an empty, a waiting or a failed part shows. It is Magma's default, the
same in every product, so that the agents of the products ask for it (`get_pattern`) instead of
guessing. Its group is one of `navigation`, `data`, `input`, `messages-and-states`, `ai`. The
format is `docs/PATTERNS.md`, "The format". A rule of composition valid in any view is the
design language; the arrangement of a whole view, a layout (`design/references/levels.md`).

## new

Follow `design/references/new.md`, with:

- the draft: `npx nx run stencil:generate.pattern <id> --group <group> --need "<the need>"`; a
  `candidate` (a need Magma knows, not defined) is turned into the pattern, keeping its id;
- **the variables**: the few questions about the situation that decide the case, never a domain
  (no municipality, no product); each with its values and what it means; values are text, quote
  `yes`, `no` and numbers;
- **the cases**: values of the variables; `use` gives the parts of the solution, each
  `{ role, use }`, the component as `mds-tag attribute=value`, the text of the application as
  `<what it holds>` (`docs/PATTERNS.md`, "The parts of a case"); once the previews exist, in the
  order of their parts; `rules` names the rules of the domains the case relies on
  (`[rhythm/inset]`); every combination falls in one case, a gap (`note`) or a not-applicable
  entry (`why`);
- **the situations**: actions every application has (save a form in a dialog, delete from a
  list, copy a link, export a big file, lose the connection), each with its case;
- **what is always true**, each rule `checked-by: review` or `lint` (with `lint-planned` for a
  rule to write), and the **open choices** a product may narrow;
- `not-for`, `high-stakes` (a payment, a destructive action, a legal step), `components`,
  `related`, and `validated-on`, empty until a product checks it;
- the parts, the behaviour over time, accessibility, content, and the **Magma gaps** found.

## change

Follow `design/references/change.md`. What differs: a case or an open choice that goes, and a
pattern that goes, may break a product layer that cites them, so `pr-risk` sets the review level
to contract; a product layer narrows only the open choices and adds situations of its domain.

## preview

Follow `design/references/preview.md`: one preview per case, `previews/<id>/<case>.html`.

## list

Read only, the filters as the arguments name them:

```bash
npx nx run stencil:list.patterns -- [--kind pattern] [--group <group>] [--status candidate|draft|decided] [--not-validated]
```

Without `--kind`, the domains come first, then the blocks, the layouts and the patterns by group:
it is the list `get_pattern` gives with no argument. Show it as it comes; then, in one line each,
how many are candidates (needs Magma knows and has not defined), and which decided ones were
validated on no product yet.
