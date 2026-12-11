# The register of choices

Every choice the maintainer makes is recorded at once, with its date and his words, the level it
belongs to and the file it goes to. A line stays in the register until it is written there; then
it says where and in which pull request. The register is what makes a choice about how an element
is represented (an item of a list as an `mds-entity`, the room a scrolling region leaves for its
shadows) reach the next agent instead of staying in one conversation (#1625).

## Where it is

`.claude/research/design-decisions-register.md` in the main checkout: `.claude/research/` is
git-ignored and lives there only, never in a worktree (the folder above
`git rev-parse --path-format=absolute --git-common-dir`). It is the maintainer's working file:
written in his language, ASCII only. The first register is the session of 2026-11-30 on the
studio (Colours, the home, Themes); the home of the studio (#1649, 2026-12-04 to 2026-12-10)
added its lines after them.

## A line

| # | Choice (date, who, his words) | Level | Where it goes | State |
| --- | --- | --- | --- | --- |

- **The choice**: what was decided, the date, who, and his words in quotes when he gave them;
  the measure behind it when there is one ("the name goes from 162 to 79 px"); the rendered
  comparison it was chosen on (the path of the image or of the drafts).
- **The level**: a code of `levels.md`, two when it spans two (`L, C`), with `?` while the
  maintainer has not confirmed it.
- **Where it goes**: the file and its section, as precise as the next agent needs to write it.
- **The state**: one of `da scrivere`; `applicata in <product> (<where>)`, meanwhile;
  `in attesa del livello`; `domanda aperta`; `issue #<n>`; `dossier <family>` (files 4 and 5);
  `PR #<n>`, then `merged`; `superata dalla <n>`, a line a later choice replaced, kept with it.

**When.** At once, when the choice is made, before the next piece. A correction given without
its why is applied and recorded, and its why asked with the next piece. A choice of a Magma level
is applied in the product meanwhile, and kept there until Magma has it.

## The maintainer's own edits

There is a moment when the maintainer fixes markup and CSS himself, in the worktree of the try.
His edits are decisions:

1. **Read his diff first**, before touching a file (`git status`, `git diff` in that worktree):
   it changed under you.
2. **Keep it.** Never rewrite it, never revert it; commit it apart from your work, with a
   message that says what changed.
3. **Never ask why.** Speak only when an edit breaks a rule already decided, naming the rule and
   its source (`conflicts.md`).
4. **Record the preference it expresses** at its level: how an element is represented, a spacing,
   a choice of component.

## Lessons from his corrections

His corrections are how Magma learns to write markup and CSS as a design choice. Each hunk of
his diff is a lesson: what the agent wrote, what he wrote. A second table of the register keeps
them:

| # | File and line | The agent wrote | He wrote | Level | Where it goes | Check |
| --- | --- | --- | --- | --- | --- | --- |

They go by kind to homes that already exist and already reach the agents of the products:

- a rule of composition (what goes where, how much room, how a region behaves): a domain of the
  design language, with its case and its preview (`/magma-dev:design-language`);
- how a component is written or placed: its `usage/2. Examples.md`, `3. Mistakes.md` (the
  agent's form as INCORRECT, his as CORRECT) or its file 5;
- markup and CSS valid for any interface: `docs/agents/mistakes.md` (a rule in bold) or
  `docs/agents/conventions.md`, "Styling components from outside";
- a choice of one view: it stays in the product.

Each lesson gets its check where one can hold it (`levels.md`, "Every lesson with its check"),
so the next agent does not repeat it. The first one: the agent wrote `gap-inline` between
swatches, he wrote `gap-100`; it became the relation `between-markers` (#1626) and the lint rule
`magma/rhythm-relations` (#1630).

## Emptying the register

At the end of each view, not of the whole product, the lines of a Magma level become work on
Magma:

1. **Group them by destination**: a domain, a layout, a block, a pattern, a component, the lint,
   `docs/agents/`. One pull request per destination, so each is reviewed and merged on its own.
2. **Check that each is still open**: a line may have been written meanwhile (search the
   destination for it); then its state names the pull request that wrote it, and nothing else
   is done.
3. **Write it through the skill of its level** (`levels.md`), with the line's words and date in
   the `## Decisions` row it adds, and its preview when it changes a case.
4. **The pull request** goes into `main` off `main` (or into the branch of the epic that holds
   the destination), and cites the lines it writes. Several pull requests that serve one issue
   say `Refs #<issue>`; only the last says `Closes`, and their branches are not linked to the
   issue, since a branch made with `gh issue develop` closes its issue on merge.
5. **The line names it**: the state becomes `PR #<n>`, and `merged` once it is.

What does not take a pull request now:

- **files 4 and 5 of a family not written yet**: when the family has its dossier
  (`.claude/research/<family>.md`), the line goes to a section of it, "From the register", and
  its pull request into epic #1579 writes it: the state says `dossier <family>`; a family not
  started keeps the line here, the state `famiglia <family> (#1579)`, and its research starts
  from it;
- **a change of a component's code**: an issue on `main`, opened only on the maintainer's yes;
- **a level with `?`**: it waits for his word;
- **the product's lines**: they stay in its layer, its model and its docs.
