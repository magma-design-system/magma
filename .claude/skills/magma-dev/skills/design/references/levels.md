# The levels of a design statement

Every statement of the maintainer, and every choice a reference shows, has one level: the place
where it is decided once, so that the next agent finds it. Deciding the level comes before
anything else (#1625, "Why a family").

## How to tell them apart

Ask in this order; the first yes gives the level.

| Question | Level | Code |
| --- | --- | --- |
| Does it hold in every view of every product: the space between two things, which action weighs more, the style of a title, a surface, a width, the density? | the design language | LD |
| Does it place the regions of a whole view for a kind of work (where the panels go, what stays in view, what a narrow window shows)? | a layout | L |
| Is it a section of a page that comes back in the same arrangement in two patterns or more? | a building block | B |
| Is it a task across components and time (where a message goes, when to ask, what an empty or a failed part shows)? | a pattern | P |
| Is it about one component: which one answers a need, where it goes and what sits around it, how it is written, what it does? | a component | C |
| Is it markup or CSS valid for any interface, whatever the components? | any interface | I |
| Is it a choice of one product or of one of its views? | the product | S |
| Is it about how the work is done (how a piece is shown, when the checks run)? | this skill | K |

A statement can touch two levels: split it. "A dropdown inside a scrolling column is clipped,
give it `strategy="fixed"`" is a rule of the design language (a clipping region and what is
anchored in it) and the placement of two components (their files 5): two lines of the register,
two destinations.

**A Magma level or the product?** They read alike: a choice of the product and a default of
Magma both sound like "do it this way". Ask "only here, or in every product?" when the
statement does not say, recommending the product when the reason names this view only. A level
not settled is written with a `?` (`LD?`) and waits for the maintainer's word before it reaches
Magma; meanwhile the product applies it.

**A block is never designed in advance**: a section becomes one when it comes back in two
patterns. With fewer, it is a region of a layout, or a part of a pattern.

## Where each level is written

| Code | Where | Skill or method | What is decided there (read before writing) |
| --- | --- | --- | --- |
| LD | `docs/agents/patterns/<domain>.md`, `kind: design-language`: `actions`, `density`, `rhythm`, `surfaces`, `titles`, `widths` | `/magma-dev:design-language` | its cases (rules), `always-true`, `## Decisions` |
| L | `docs/agents/patterns/<id>.md`, `kind: layout`: `workspace`, `list-and-detail` | `/magma-dev:design-layout` | its regions and their narrow form, `always-true`, `fits`, `## Decisions` |
| B | `docs/agents/patterns/<id>.md`, `kind: block` | `/magma-dev:design-block` | its regions, its situations, `used-by` |
| P | `docs/agents/patterns/<id>.md`, `kind: pattern` | `/magma-dev:design-pattern` | its cases, `not-for`, `always-true`, `## Decisions` |
| C, need and place | `projects/stencil/src/components/<tag>/usage/4. When to use.md` and `5. Placement context.md` | epic #1579: until it lands they live on its branch (`git show <epic branch>:<path>`); a family not written yet keeps the line in its dossier, `.claude/research/<family>.md`, for its pull request into the epic | the `Use it for` and `Not for` of the component and of its look-alikes |
| C, how it is written | its `usage/2. Examples.md` (CORRECT) and `3. Mistakes.md` (the agent's form as INCORRECT, the maintainer's as CORRECT) | the usage docs of `projects/stencil/SPEC.md` | its usage files and its JSDoc |
| C, what it does | its code: an issue on `main`, opened on the maintainer's yes; a new component through `/magma-dev:component-new` | `docs/WORKFLOW.md` | its API, its tests, its open issues |
| I | `docs/agents/mistakes.md` (a rule in bold, shipped and listed by the skill `ui`) or `docs/agents/conventions.md`, "Styling components from outside" | by hand, with its check | those two files |
| S | a product's layer (`magma/patterns/<id>.md`, `/magma:pattern-layer`) and its code; for the studio its model, docs and glossary in `projects/studio/` | the product's own | its model, its decisions log, its layer |
| K | the references of this skill; `v2:design-build` too when it holds for any design system (repository `vitto/v2`, a change there) | `/magma-dev:context-review` | these references |

A line of the brand (a mark, a ground, an illustration of Magma) goes to `projects/identity`, and
is asked first: a choice of one product's look is not the brand.

## Every lesson with its check

A rule that only a reader keeps is broken again by the next agent. Where a machine can hold it,
the line names its check with its destination: a rule of the lint (`projects/lint`, the consumer
lint shipped in magma), the check of the patterns (`checked-by: lint`, `lint-planned`), or a case
of the eval suite of the Claude Code plugin (#1617, on the branch of epic #1579 until it lands).
Example:
`between-markers` (#1626) came with `magma/rhythm-relations` (#1630), which flags a numeric step
where a relation of the rhythm belongs.
