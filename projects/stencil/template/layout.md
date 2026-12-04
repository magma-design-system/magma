---
# A Magma layout (#1624): the format and the commands are in docs/PATTERNS.md, "A layout". The
# arrangement of a whole view for a kind of work: its regions in the order of the view, and what
# each becomes on a narrow window, required. The check says what is still missing:
# nx run stencil:check.patterns (after nx run stencil:build).
id: {{id}}
kind: layout
title: {{title}}
group: {{group}}
layer: magma
status: draft
# The need: the work the view is for, in one sentence, no component in it.
need: >-
  {{need}}
# The rule of the layout in one sentence: the bold line under the title.
principle:
# The words an agent may use for this view.
keywords: []
# The needs another pattern, block or layout answers, { need: ..., use: <id> }.
not-for: []
# What the layout takes for granted.
assumptions: []
high-stakes: false
# The kinds of work it fits: tool-over-time, task-once, page-read-once.
fits: []
# The components the regions use, on a wide and on a narrow window.
components: []
# The patterns or layouts that use it, one at least: each names the layout among its related.
used-by: []
# The related patterns, blocks and layouts.
related: []
# The products this default was validated on, added once one uses it.
validated-on: []

# What decides which regions show: the few variables of the view, never a domain. room is
# required, values wide and narrow, its threshold in means (the width of the window, or of the
# element that holds the view).
#   name: { values: [a, b], means: "what the variable asks" }   (quote yes, no and numbers)
variables:
  room:
    values: [wide, narrow]
    means: "TODO: from which width the regions stand side by side, and why"
# The regions, in the order of the view: when each shows (values of the variables, never room,
# left out = every combination), whether it always shows there (required), what goes in it, what
# to use, and what it becomes on a narrow window (narrow, required once decided: becomes one of
# stacked, folded, docked, menu, select, left-out; what; use when it changes).
#   - { id: ..., when: { <variable>: <value> }, required: true, what: "...", use: ["mds-tag attribute=value"],
#       narrow: { becomes: stacked, what: "...", use: ["mds-tag attribute=value"] } }
regions: []
# What holds in every product: a product layer cannot change it.
#   - { id: ..., rule: "...", checked-by: review | lint, lint: magma/<rule>, lint-planned: magma/<rule> }
always-true: []
# What a product layer may narrow: { id: ..., default: ..., may: "..." }.
open-choices: []
# Situations every application has, no domain, each with a value of every variable and an id,
# kebab-case and unique in the layout (required once decided), the name of its preview,
# previews/<layout>/<id>.html; one at least on a narrow window (room: narrow):
#   { id: ..., situation: "...", <variable>: <value>, note: "..." }, or { situation: "...", use: <id> }.
situations: []
---

# {{title}}

****

## When to use it

<!-- The work the view is for, the patterns that use it, and what it is not. -->

## What decides it

<!-- The variables, in words: the questions to ask about the view; the threshold of room. -->

## Layout

<!-- How the regions stand on a wide window (the order, which is widest, what scrolls and what
     stays in view) and on a narrow one (what each region becomes), the spaces as relations of
     the rhythm (rhythm/<id>). -->

## Behaviour over time

<!-- Optional: what moves as the person works in the view (opening an item, the narrow form
     opening and closing). -->

## Accessibility

<!-- Landmarks, headings, the order of reading and of Tab, what is read out. -->

## Content

<!-- The texts of each region, with examples. -->

## Magma gaps

<!-- What Magma lacks for this layout, each one an issue to open. -->

## Decisions

| Date | Decision | Why |
| --- | --- | --- |
| {{date}} | Draft | {{need}} |
