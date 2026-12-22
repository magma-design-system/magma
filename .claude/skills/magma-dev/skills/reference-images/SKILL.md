---
name: reference-images
description: Read layouts of other products for a pattern, component or family; each finding confirms, contradicts or adds a case. Use when the maintainer shares example layouts or screenshots.
argument-hint: <the subject: a pattern id, a component tag or a family>
---

# Reference images

The subject: $ARGUMENTS. If it is empty, ask which pattern, component or family the images are
for, and nothing else.

Screens of other products, done well, show what a source in words rarely says: where a thing
sits, how wide it is, what is around it, what it holds, what happens on a narrow screen. They are
evidence, not a source that decides: what Magma decided stays decided until the maintainer
changes it. Talk in the maintainer's language; the reading is written in English, ASCII only, as
the files of the dossiers.

## Where things are

| What | Where |
| --- | --- |
| The images of a subject | `.claude/research/shots/<subject>/`, a sub-folder per region or case when it helps |
| Its reading | `.claude/research/<subject>-images.md` |
| A pattern, read against | `docs/agents/patterns/<id>.md`: its frontmatter (cases or regions, always true, open choices, situations), its `## Decisions`, its previews |
| A component, read against | its `usage/` files and its API; during epic #1579, the drafts of the family's dossier `.claude/research/<family>.md` |
| A new component, read against | its issue and its prototype, the markup the previews draw with `data-prototype="<tag>"` |

`<subject>` is a pattern's id (`app-shell`), a component's tag (`mds-modal`) or a family's name.
`.claude/research/` is git-ignored and lives in the main checkout only, never in a worktree: read
and write it there (the folder above `git rev-parse --path-format=absolute --git-common-dir`).
The images are other people's work, read here to learn: never commit them, attach them to an
issue or a pull request, or publish them. A decision taken on them cites the reading by its path.

## 1. The images

1. **In the folder**: list `.claude/research/shots/<subject>/`, its sub-folders included. An
   image the reading already names is not read again.
2. **Attached to the conversation** (a cloud session cannot read the maintainer's folder): when
   the host stores them as files, copy each into the folder, named
   `<product>-<what it shows>.<ext>` in kebab-case, and say the names; when it shows them only in
   the conversation, give each such a name in the reading and mark it `attached, not on disk`.
3. **Say what arrived** before reading: how many images, grouped by what they show of the subject
   (a region, a case, a width).

## 2. Read only the subject

One image at a time, only the subject: the view and the region it sits in, its container, its
width and orientation, what sits around it as position, what it holds and how many, the narrow
screen, the need it serves; for a pattern, the case or the region the image shows. The rest of
the page is context and is never judged: no remark on its buttons, forms or text. What the image
does not show (a state, a width, the mode) is written as not visible, never guessed.

## 3. Classify each finding

Against what is written (the table above):

- **confirms**: the image does what Magma wrote;
- **contradicts**: it does otherwise, naming the line of Magma it contradicts;
- **a new case**: a situation, a state or a region Magma has not written.

Flag an image where the same name is another concept, and for a pair of look-alikes say which
one the image shows and by which criterion. Say how many images show each finding: a finding of
many products weighs more than one, but a count decides nothing.

## 4. Write the reading

`.claude/research/<subject>-images.md`, as `modal-images.md` of epic #1579:

1. what the images show, and the criterion of what counts;
2. a short summary, a table `Finding | Images | Confirms, contradicts or new | Against`;
3. example by example, each under its file name;
4. the changes it proposes to what is written, each with the images behind it.

## 5. What the maintainer decides

1. **The summary first**, in the maintainer's language; then the proposed changes, one decision
   at a time, multiple choice with the recommended option first. A finding that contradicts a
   decision Magma took shows its row of `## Decisions` and becomes a question, never an automatic
   change.
2. **Seen before it is kept**: a look is shown rendered on the real components (draft previews in
   `.claude/previews/<id>/`, served by `npx nx run mcp:serve.previews`) before it is kept.
3. **The skill that owns the file writes the change**: `/magma-dev:pattern-change` for a defined
   pattern, `/magma-dev:pattern-new` for one not defined yet, step 4 of
   `/magma-dev:when-and-where` for the files 4 and 5 of a family, `/magma-dev:component-new` for
   a component. A row of `## Decisions` taken on an image cites `.claude/research/<subject>-images.md`
   and the example.
