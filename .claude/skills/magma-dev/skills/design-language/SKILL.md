---
name: design-language
description: The domains of Magma's design language (rhythm, actions, titles, surfaces, widths, density) - new, change, preview, list - with what differs from the other levels. A child of /magma-dev:design, launched by name or read by it.
argument-hint: new <what it settles> | change <domain> [what] | preview <domain> [case or rule] | list
disable-model-invocation: true
---

# The design language

What arrived: $ARGUMENTS. The first word picks the work: `new`, `change`, `preview` or `list`;
without it, ask which, with the domain.

A child of `/magma-dev:design`: the method is in its references
(`.claude/skills/magma-dev/skills/design/references/`, below `design/references/`), and this file
holds only what differs for a domain. Read from `design`, it receives a group of statements
already checked; launched by name, first run the check of `design/references/conflicts.md` on
what the maintainer said, and record his choices in the register
(`design/references/register.md`).

## The level

A domain (#1189) says how the parts stand together in every view of every product: the space
between two elements (`rhythm`), which action weighs more (`actions`), the style of a title
(`titles`), when a surface and what it clips (`surfaces`), how wide (`widths`), how dense
(`density`). The format is `docs/PATTERNS.md`, "A domain of the design language".

A new domain is rare: a statement of this level is most often a case or a rule of one of the six.
A statement that names one view, one region of a kind of work, or one component is another level
(`design/references/levels.md`). The lessons of the maintainer's own edits often land here: a
rule of composition he wrote by hand becomes a case or a rule, with its check
(`design/references/register.md`, "Lessons from his corrections"). A new space between two
things is a relation of the rhythm with a name, never a numeric step (the rule "an agent writes
the relation, never the step", 2026-10-30): `between-markers` (#1626) came so.

## new

Follow `design/references/new.md`, with:

- the draft: `npx nx run stencil:generate.pattern <id> --kind design-language --need "<what it settles>"`;
  a case or a rule of an existing domain is `change`, not `new`;
- **no group**: the design language is its place, and the list puts the domains first;
- **the variables of the context, not of a situation**: for the rhythm the relation between two
  elements, for the actions the region and the role of the action; every combination has one
  answer, and the coverage proves it as for a pattern;
- **the cases are rules**: `where` gives the answer, with the value of today; a domain never
  gives a case and a rule the same id, and they are cited as `<domain>/<id>`;
- **`serves`** on each case and rule: `inclusive`, `enabling`, `intuitive` or `flexible`;
- **`carried-by`**, strongest first: the default of a component, a custom property, a utility, a
  lint rule; the guide is always a carrier. A carrier not built yet goes in
  `carried-by-planned`, and the case gives the value to write until it ships;
- `use` may stay the bare `mds-tag attribute=value` until #1406 decides the roles of a domain.

## change

Follow `design/references/change.md`. What differs: a case added or changed binds every product
the same way, as an "Always true" rule does: `pr-risk` sets the review level to contract, and the
maintainer gives an explicit yes. Only the open choices of a domain go to a product layer
(`density`, for one). A carrier that is built moves from `carried-by-planned` to `carried-by` (the
check asks for it), with no decision.

## preview

Follow `design/references/preview.md`. The previews of a domain are a pilot (`widths`,
2026-11-01): a case may have one, `previews/<domain>/<case>.html`, and a rule of its own too,
`previews/<domain>/<rule>.html` (#1221), when an example shows the rule at work. Until the pilot
is weighed, the check takes them and does not list the ones a domain lacks: make one when the
rule is hard to see in words.

## list

Read only: `npx nx run stencil:list.patterns -- --kind design-language`, shown as it comes.
