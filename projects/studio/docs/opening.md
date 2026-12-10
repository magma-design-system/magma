# The opening

The view that opened the preset to work on, before the stages, until #1649: its starts are in the
[introduction](introduction.md) now.

Address: `#/opening`, an alias that opens the introduction at its starts (`#/introduction/starts`,
the router writing it in place), so no link written before breaks.

On 2026-11-30 the maintainer decided that the starts belong in the home, a centred page for this
kind of content (`.claude/research/studio-home-layout.md` of the repository), and #1649 built it
region by region: the view **Opening** (`src/features/opening/`) went, its starts became the
section **Choose where to start** of the introduction, under the hero
(`src/features/introduction/starts.tsx`),
and the main action of the hero resumes the draft, or opens Magma's preset when the studio holds
none. **New theme** in [Themes](themes.md) leads to those starts until the part of Themes of
#1632 makes it a dialog of its own.

What the starts open has not changed (`src/engine/opening.ts`, `src/state/opening.ts`): Magma's
preset, or the preset of a project from its file (Import a preset); a ready theme makes a theme
of the product, a copy of the family of its tint in the `tone` group with its accents and its
modes (`my-editorial`, renamed in Themes); a brand colour becomes a family of `brand`, a `variant`
that points at it and a theme of the product with its accent on it (`my-brand`). The short name of
the copy is its own, with no hyphen: the themes and their surfaces are keyed by the short name of
a family. A start opens a whole work and leads on to Colours; over work with changes it keeps that
work, and a toast in the region of the toasts says what opened, with **Undo** (confirm-action,
`act-then-undo`). The candidates of a brand colour, alternatives generated and measured, are new
work of the engine, not built here.

What a preset brings in and how it goes out: [The preset in and out](preset.md).
