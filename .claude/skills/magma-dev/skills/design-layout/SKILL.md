---
name: design-layout
description: The layouts of Magma (kind layout, the arrangement of a whole view and its narrow form) - new, change, preview, list - with what differs from the other levels. A child of /magma-dev:design, launched by name or read by it.
argument-hint: new <the kind of work> | change <id> [what] | preview <id> [situation] | list
disable-model-invocation: true
---

# The layouts

What arrived: $ARGUMENTS. The first word picks the work: `new`, `change`, `preview` or `list`;
without it, ask which, with the kind of work or the id.

A child of `/magma-dev:design`: the method is in its references
(`.claude/skills/magma-dev/skills/design/references/`, below `design/references/`), and this file
holds only what differs for a layout. Read from `design`, it receives a group of statements
already checked; launched by name, first run the check of `design/references/conflicts.md` on
what the maintainer said, and record his choices in the register
(`design/references/register.md`).

## The level

A layout (#1624) is the arrangement of a whole view for a kind of work: a tool used over time
beside its live result (`workspace`), a list beside the item it opens (`list-and-detail`). Where
the panels of a view go, what stays in view and what a narrow window shows. The format is
`docs/PATTERNS.md`, "A layout"; the first two are a pilot (2026-12-02), measured on the view
cases of the evals of the Claude Code plugin.

A layout is born from views: the regions and their narrow form that hold for a kind of work are
the layout; the names, the tools and the words of one view are the product's
(`design/references/levels.md`). Its narrow form is chosen on a render, the ways side by side at
the width where they differ, as the folded list and the docked result of `workspace` were
(2026-12-02, `design/references/views.md`, step 4).

## new

Follow `design/references/new.md`, with:

- the draft: `npx nx run stencil:generate.pattern <id> --kind layout --group <group> --need "<the need>"`;
- **the regions of the whole view**, in its order (the bar, the list, the controls, the
  result...), `{ id, when, required, what, use }`: `what` names the block, the pattern or the
  component that fills it, `use` the components it writes;
- **the narrow form, required** (`widths`, `reflow`: 320 CSS px, WCAG 2.2, 1.4.10): the variable
  `room`, `wide` and `narrow`, its threshold in `means`; each region says what it becomes,
  `narrow: { becomes, what, use }`, `becomes` one of `stacked`, `folded`, `docked`, `menu`,
  `select`, `left-out`; a region's `when` never names `room`;
- **`fits`**: `tool-over-time`, `task-once`, `page-read-once`;
- **`used-by`**, one pattern or layout at least, which names it back among its `related`;
- the sections: Regions (generated, with the narrow form), Layout (required: how the regions
  stand on a wide and on a narrow window), Behaviour over time, optional.

A decided layout gives every region its narrow form and shows it in a situation with
`room: narrow`, with its preview; the check fails otherwise.

## change

Follow `design/references/change.md`. What differs: a region that goes or becomes required is a
change every view that lays it out must follow, so `pr-risk` sets the review level to contract.
The narrow form of a region can change, never go: a product layer cannot drop it either.

## preview

Follow `design/references/preview.md`, reading "case" as "situation": each situation has an `id`
and its preview is `previews/<layout>/<situation>.html`; its values give the regions that show,
and the stage lays them out as the Layout section says. A situation with `room: narrow` shows the
narrow form: the stage holds both forms in one markup, the threshold a query of the window, and
is judged at a narrow width (`render_preview` with `width`, `?width=320` in
`mcp:serve.previews`). A stage that is a whole view takes `whole-page: true`.

## list

Read only: `npx nx run stencil:list.patterns -- --kind layout`, shown as it comes, with the
products of `validated-on`.
