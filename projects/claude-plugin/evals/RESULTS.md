# Results

Runs of 2026-11-28 on Claude Code 2.1.325, judge `claude-sonnet-5-5`, with the flags of the
[README](README.md#running-it). The before arm is the build of 13f08e65b (the base of epic
#1579), the after arm the build of 1001546a8 (the pilot #1580). Costs are list-price estimates of
a valid run, judge included; the runs spent the quota of the plan.

| Case | Haiku 5.5, before / after | Sonnet 5.5, before / after | Opus 5.5, before / after | Floor before | Floor after |
| --- | --- | --- | --- | --- | --- |
| application-once | 0/5 / 0/5 | 0/3 / 5/5 | 0/4 / - | none | **Sonnet 5.5** |
| editor-stages | 0/5 / 5/5 | 5/5 / 3/3 | - / - | **Sonnet 5.5** | **Haiku 5.5** |
| ai-followups | 5/5 / 5/5 | 3/3 / 3/3 | - / - | **Haiku 5.5** | **Haiku 5.5** |
| permit-status | 1/5 / 2/5 | 1/3 / 5/5 | 5/5 / - | **Opus 5.5** | **Sonnet 5.5** (finding 3) |
| invoice-statuses | 4/5 / 5/5 | 3/3 / 3/3 | - / - | **Haiku 5.5**, at the threshold | **Haiku 5.5** |
| supplier-columns | 0/5 / 5/5 | 3/5 / 3/5 | 4/5 / - | **Opus 5.5**, at the threshold | **Haiku 5.5** (finding 4) |
| share-access | 4/5 / 5/5 | 3/3 / 3/3 | - / - | **Haiku 5.5**, at the threshold | **Haiku 5.5** |
| disconnect-confirm | 0/5 / 5/5 | 0/3 / 3/3 | 0/5 / - | none | **Haiku 5.5** |
| publish-outcome | 5/5 / 5/5 | 3/3 / 3/3 | - / - | **Haiku 5.5** | **Haiku 5.5** |
| user-edit-groups | 5/5 / 5/5 | 3/3 / 3/3 | - / - | **Haiku 5.5** | **Haiku 5.5** |

| Model | Valid runs | Cost a run | Spent on valid runs |
| --- | --- | --- | --- |
| Haiku 5.5 | 100 | 0.05 USD | 4.68 USD |
| Sonnet 5.5 | 70 | 0.28 USD | 19.39 USD |
| Opus 5.5 | 19 | 1.33 USD | 25.26 USD |

How to read it:

- **a/b** is the runs where every grader passed, over the valid runs, with the graders as they
  are now (findings 1 and 2 fixed two regexes; the earlier runs were graded again on the page
  their transcript wrote). A run is valid when it ended without an API error and every judge
  call answered: 9 runs met the 5-hour limit of the plan and one Opus run hit the cost ceiling
  before its judge; they are left out (the Opus page, read by hand, fails point 3 of
  application-once: its way forward says "Avanti").
- **The floor** is the first model with at least 4 passes over 5, going up from Haiku; a model
  with two failures already is not run further, and a model above the floor is not run (the
  dashes). Sonnet has 3 runs where Haiku holds: they were the first measure of the pilot.
- **With the files, Haiku holds 8 cases of 10, and Sonnet the other two**: the floor of the
  component choice with the usage files is Haiku 5.5, but for application-once and permit-status,
  where it is Sonnet 5.5. **Without them, no model holds application-once and
  disconnect-confirm**, Opus included, and permit-status and supplier-columns need Opus: the usage
  files carry a decision that no model infers from the catalogue alone. With the files, Haiku
  passes cases that Opus fails without them.
- Haiku fails with the files in two places: application-once (all 10 runs on both arms pick
  mds-stepper-bar and write a bare "Avanti", though on the after arm `get_component` gave it the
  line "named after the step it leads to"), and permit-status (finding 3).
- The first 60 Sonnet runs (3 a case and arm) kept no transcript, so findings 1 and 2 could not
  be applied to them; the 10 Sonnet runs with a transcript show no case where those fixes would
  change a result.

## Findings

1. **`tab` matched the wrong component; fixed.** `<mds-tab\b` also matches `<mds-tab-bar`, the
   bar fixed to the bottom of a mobile app. Haiku chose it on the before arm in editor-stages and
   in all 5 runs of supplier-columns; one run of editor-stages passed with it. The grader is now
   `<mds-tab[\s>/]`.
2. **`outcome-shown` missed a banner created by the script; fixed.** One Haiku run of
   publish-outcome, after, tells the outcome with an `mds-banner` that its script creates
   (`document.createElement('mds-banner')`): right, but no `<mds-banner` in the markup. The
   grader now also matches `createElement('mds-banner')` and `createElement('mds-toast')`.
3. **permit-status: mds-label is a third candidate, and the case does not decide it.** Haiku
   writes the categories with `mds-label` in 3 runs of 5 after the files (and status and
   categories with it in 4 of 5 before them); the description of mds-label calls it "the tag/chip
   used to display a short, non-interactive piece of text such as a status, a category", and it
   has no usage files 4 and 5 yet. On the rule under test alone (the status is an `mds-badge`),
   Haiku passes 4 of 5 after (the fifth wrote no Magma component). Open choice for the maintainer:
   either mds-label is a right answer for a category (the `chip` grader accepts it, and Haiku
   holds the case), or mds-label gets a Not for that sends the category to mds-chip.
4. **supplier-columns on Sonnet: every failure is a split vote.** The 4 failing runs of Sonnet,
   on both arms, are 2 votes of 3 against; every Haiku run was judged unanimously. The one
   failing page with a transcript holds the data and Modifica in a side column and mds-tab at the
   top of the main column with its four panels under it, which passes the three points as
   written. Read it as noise of the judge near its threshold, not as a drop from the files:
   Haiku passes 5 of 5 with them and 0 of 5 without (it picked mds-tab-bar).
5. **Opus costs 28 times Haiku here**: 45 to 65 tool calls a run, reading the guides
   (`get_guide` 6 to 11 times a run) and the patterns, against 25 to 35 for Sonnet and Haiku. It
   ran only on the before arm, where no cheaper model held; its cost with the files is not
   measured.
6. **A lint check makes Haiku hold application-once; landed with #1612 (PR #1613).** The rule
   `magma/stepper-forward-named` (in a file with an `mds-stepper-bar`, an `mds-button` labelled
   only with a word for "next" is reported), built on 1001546a8 in a worktree of its own and run
   as a third arm: Haiku 4 of 5, against 0 of 5 with the same files and no check. In 3 runs
   `check_markup` reported it and Haiku renamed the buttons ("Avanti: Preferenze"); in one it
   named them right with no report; the failing run is a split vote (2 of 3 against), with the
   buttons named. The rule fires only where there is a stepper, so the other cases keep the
   figures of the after arm. With it, and with the `chip` grader of permit-status accepting
   mds-label (finding 3), Haiku would hold all ten cases.
