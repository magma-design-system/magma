# The check against what is decided

Run before anything is written, on every statement, by the entry and by a child launched by
name alike: a statement written over a decision it ignores undoes a choice the maintainer
already made, with its reasons.

## 1. Find what is decided at its level

For each statement, read the sources of its level (`levels.md`, "Where each level is written"):

- the file it would change: `## Decisions` (the date, the decision, the why), `always-true`,
  `not-for`, its cases or regions, its open choices;
- the files that cite it: `grep -n "<id>" docs/agents/patterns/*.md`, and the rules of the
  domains a case relies on (`rules`, `{ id, from: <domain> }`);
- for a component, its usage files, its files 4 and 5 (`Use it for`, `Not for`, on the branch of
  epic #1579 until it lands), and the look-alikes they name;
- the project: its object model (the sections the view touches), its docs, its glossary, its
  decisions log, its layer;
- the register: a line still waiting on the same thing, and the lines superseded by it.

## 2. Say where it stands

Each statement gets one outcome, with its source:

| Outcome | When | What follows |
| --- | --- | --- |
| **agrees** | a decision already says it | name the decision; nothing to ask |
| **goes against** | a decision says otherwise | quote it with its source (file and section, or the date and the words); a question, never a silent change |
| **another road** | not against a decision, but a different way to the same end | a question, the decided way and the new one side by side |
| **new** | nothing decided on it | a question when it binds more than one view; otherwise apply it and record it |

A statement that goes against a decision comes with a reading when one exists: what the decision
meant to forbid, and whether the statement falls outside it. On the home of the studio the rule
"never here: the controls of the work" (the model, section 5) met the starts the maintainer
wanted in the home; the reading "it forbade the controls of the steps, not the starts" became
the question, and his yes changed the rule (2026-11-30).

## 3. What a product cannot change

- An "Always true" rule of Magma holds in every product: a product layer cannot narrow or drop
  it. A statement against one is a change of Magma, for every product, or it is not made: say
  so, say that `pr-risk` raises the review level to contract, and ask for an explicit yes.
- A case of a domain of the design language binds every product the same way; only its open
  choices go to a layer.
- A source that contradicts a decision Magma took (another design system, a reference image) is
  a question, never an automatic change.

## 4. The table

Show the outcomes as one table before the questions, the outcome in bold:

| What it says | Level | Against what is decided |
| --- | --- | --- |
| The view Opening is not needed | the studio | **another road**: the model has Introduction -> Opening -> 1. Colours (section 5) |

The questions follow, as `SKILL.md`, step 3, says; every answer goes to the register
(`register.md`).
