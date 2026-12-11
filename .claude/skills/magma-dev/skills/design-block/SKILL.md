---
name: design-block
description: The building blocks of Magma (kind block, a section of a page that comes back in two patterns or more) - new, change, preview, list - with what differs from the other levels. A child of /magma-dev:design, launched by name or read by it.
argument-hint: new <the section> | change <id> [what] | preview <id> [situation] | list
disable-model-invocation: true
---

# The building blocks

What arrived: $ARGUMENTS. The first word picks the work: `new`, `change`, `preview` or `list`;
without it, ask which, with the section or the id.

A child of `/magma-dev:design`: the method is in its references
(`.claude/skills/magma-dev/skills/design/references/`, below `design/references/`), and this file
holds only what differs for a block. Read from `design`, it receives a group of statements
already checked; launched by name, first run the check of `design/references/conflicts.md` on
what the maintainer said, and record his choices in the register
(`design/references/register.md`).

## The level

A building block (#1210) is a section of a page that comes back in the same arrangement in two
patterns or more: `page-header`, `app-shell`, `item-list`, `labels-and-values`. It is about
space, not time: structure and layout, no data, no business logic, no behaviour of its own. The
format is `docs/PATTERNS.md`, "A building block".

**Never designed in advance**: a section becomes a block when it comes back in two patterns.
With fewer, write it inside the pattern, or as a region of a layout, and say so. A statement about
the arrangement of a whole view is a layout; about one component inside the section, that
component (`design/references/levels.md`).

## new

Follow `design/references/new.md`, with:

- the draft: `npx nx run stencil:generate.pattern <id> --kind block --group <group> --need "<the need>"`;
- **regions, not cases**: `{ id, when, required, what, use }` in the order of the page; `when`
  on the variables of the block, `required: true` where it always shows; the coverage asks that
  every combination shows a required region at least. A region gives no role: its `use` stays a
  list of `tag attribute=value`;
- **`used-by`**: two patterns at least, each defined and naming the block among its `related`;
- **situations by the variables**: each gives a value of every variable, with an `id`,
  kebab-case and unique in the block (required once decided);
- the sections Regions (generated) and Layout (required: the order, the alignment on a wide and
  a narrow screen, the spaces as relations of the rhythm, cited in `always-true` as
  `{ id, from: rhythm }`), in place of Cases, Parts and Behaviour over time;
- **markup to apply, not a component**: a component is weighed once the block is stable in the
  layers of two or three products.

## change

Follow `design/references/change.md`. What differs: a region that goes or becomes required makes
every page that lays out the block change, so `pr-risk` sets the review level to contract. A
pattern added to `used-by` names the block back.

## preview

Follow `design/references/preview.md`, reading "case" as "situation": one preview per situation,
`previews/<block>/<situation>.html`, the block laid out for its values; more examples as
`<situation>.2.html`. The check lists the situations of a decided block with no preview.

## list

Read only: `npx nx run stencil:list.patterns -- --kind block`, shown as it comes.
