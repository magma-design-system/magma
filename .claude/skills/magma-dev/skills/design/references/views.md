# A view: references, dossier, questions, wireframe

The method of the three views of the studio redone by hand on 2026-11-30 (Colours, the home,
Themes), then of the home built piece by piece (#1649, PR #1664): references per view with the
reason in the file name, a form of the open choices with the recommended option first, a
wireframe after the answers, corrections on the render, the live try on a local branch.

## The dossier

One file per view, `.claude/research/<project>-<view>-layout.md` in the main checkout
(`studio-colours-layout.md` is the first), in the maintainer's language, ASCII only. It opens
with its state, updated at the end of every step, so a new conversation knows where to resume:

| Step | State |
| --- | --- |
| References read | date, how many |
| Inventory | date |
| Conflicts | how many, decided on (date) |
| Wireframe | date, the drafts and the images, his ok |
| Live try | the branch, the port |

## 1. The references

The maintainer gives reference images (other products, sketches) with his reasons. Each goes in
`.claude/research/shots/<project>-refs/<view>/`, its reason in its file name, so the reason is
never lost from the image. Read **only the arrangement**: where the regions are, what stays in
view, what is grouped with what, what a narrow window does. Not the colours, the brand, the
words: those are the project's. A reference about one component is judged on that component
only; the page around it is context.

A reference that belongs to another view is set aside for it, with the reason ("01a, the themes
as cards: for Themes and the home, not for Colours").

## 2. The inventory

What the view must keep today, from its docs and its screenshots: every tool, where it is now.
Nothing of it is dropped without a question.

## 3. The statements and the questions

Each reference and each sentence of the maintainer, split into statements, by level and checked
(`levels.md`, `conflicts.md`): one table, then the questions as one form, numbered, the
recommended option first with its reason; what is not a conflict is said as such. His answers
are recorded in the dossier ("Decided on <date>, all as proposed" or each one) and in the
register (`register.md`), with the change they make to the project's model.

## 4. The wireframe

After the answers, drafts of the view with the real components, at the widest width and at 320
CSS px: the narrow form is required of every product (`widths`, `reflow`; the layout of the view
says what each region becomes, #1624). They go in `.claude/previews/<project>-<view>/`, the
format of a preview (`docs/PATTERNS.md`, "The preview of a case"), served live by
`npx nx run mcp:serve.previews` (`--drafts`, `--port`), so the maintainer can open, edit and save
them; images in `.claude/research/shots/<project>-wireframes/<view>/`.

Where two ways are open, both are drawn and compared side by side at the width where they
differ (the narrow form of Colours: the folded list and the docked result against a bar of tabs,
chosen on their render at 390 px, 2026-12-02).

He corrects on the render: each correction goes into the draft, is shown again, and becomes a
line of the register. The wireframe is approved before the build.

## 5. The live try

On a local branch of the product (a worktree; never the branch of the main checkout), the view
is built piece by piece (`pieces.md`). Its pull request lists the regions, the corrections and
where each register line went.
