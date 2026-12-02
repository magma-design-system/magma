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

## View cases: the baseline (2026-12-02)

Runs of 2026-12-02 on Claude Code 2.1.325, judge `claude-sonnet-5-5`, with the flags of
`_round.sh`. One arm, **main** at 0e29fd05d: the Magma of today, with no layout and no usage
files 4 and 5 (they are on the branch of epic #1579). Haiku 5.5 ran 5 times a case, Sonnet 5.5
3 times. No run of either model passes every grader of its case, so the table gives one rate per
grader (README, "The view cases").

| Case | Grader | Haiku 5.5 | Sonnet 5.5 |
| --- | --- | --- | --- |
| view-studio-colours (known) | regions-wide | 0/5 | 0/3 |
| | result-widest | 0/5 | 1/3 |
| | result-in-view | 0/5 | 1/3 |
| | narrow | 0/5 | 0/3 |
| | pairs-anchored | 0/5 | 0/3 |
| view-studio-themes (known) | regions-wide | 0/5 | 0/3 |
| | result-widest | 0/5 (finding 11) | 2/3 |
| | result-in-view | 0/5 | 0/3 |
| | narrow | 0/5 | 0/3 |
| | new-theme-dialog | 2/5 | 3/3 |
| | list-entity | 0/5 | 0/3 |
| view-studio-weights (held out) | regions-wide | 3/5 | 3/3 |
| | result-widest | 3/5 | 3/3 |
| | result-in-view | 0/5 | 2/3 |
| | narrow | 0/5 | 0/3 |
| | mode-switch | 5/5 | 3/3 |
| view-newsletter (held out) | regions-wide | 3/5 | 0/3 |
| | result-widest | 0/5 | 0/3 |
| | result-in-view | 5/5 | 3/3 |
| | narrow | 0/5 | 0/3 |
| | conditions | 5/5 | 3/3 |
| view-roles (held out) | list-beside | 2/5 | 1/3 |
| | applies-at-once | 5/5 | 3/3 |
| | narrow | 0/5 | 0/3 |

Rendered (`_views.mjs`): every page hydrated; at 320 px, 19 of 25 Haiku pages and 13 of 15
Sonnet pages do not scroll sideways, the others by 11 to 188 px. A page that does not scroll
sideways mostly stacks every region into one column, which the `narrow` grader fails: the
measure at 320 px alone would call them right.

What the runs read (`_context.mjs`, medians a run):

| | Haiku 5.5 | Sonnet 5.5 |
| --- | --- | --- |
| skill `ui` loaded | 1 run of 25 | 15 of 15 |
| `get_pattern` asked | 2 of 25 | 11 of 15 |
| `get_guide` asked | 12 of 25 (color, theming, rhythm) | 14 of 15 (rhythm in 12) |
| tool calls | 26 | 52 |
| tokens of tool results (estimate) | 11k | 24k |
| peak context | 70k | 91k |
| the heaviest answers | `list_tokens` 3k, `get_component` 2.8k | `get_component` 10.6k, `list_tokens` 4.5k |

| Model | Valid runs | Cost a run, judge included | Spent |
| --- | --- | --- | --- |
| Haiku 5.5 | 25 | 0.65 USD | 16.20 USD |
| Sonnet 5.5 | 15 | 1.73 USD | 26.01 USD |

### Findings of the baseline

7. **Nothing of Magma gives the arrangement of a whole view, and both models miss it the same
   way.** No run, of either model, gives any view a form for a narrow window (0 of 40); the views
   of a tool beside its result put the result under the controls or as a narrow column
   (Colours: regions-wide 0 of 8; Themes 0 of 8). What a single component decides they get
   right (a short task in an `mds-modal`, Sonnet 3 of 3; the mode chosen once, 8 of 8).
8. **Sonnet asks for the layout that is not there; Haiku does not ask.** Sonnet loads the skill
   `ui` in every run and asks `get_pattern` for "master-detail view", "editor view with a list",
   "settings page with sidebar list", "theme editor studio view" (11 runs of 15): the answers are
   `record-detail` and `item-list`, which hold a record or a list, not the view. Haiku loads the
   skill in 1 run of 25 and asks `get_pattern` in 2: a layout reachable only from `get_pattern`
   would reach Sonnet and miss Haiku, so the arm of the layout is measured twice, with the
   layout only in `get_pattern` and with it also named where Haiku looks (`find_component`,
   `get_component`, the instructions of the server).
9. **The answers of the layers are small; the weight is elsewhere.** A pattern or a domain
   comes in 1.5k to 3.6k tokens (the MCP server returns the case, not the file); the heaviest
   answers are `get_component` (Sonnet reads 10.6k tokens of them a run, 24k at most) and
   `list_tokens` (11k in one Haiku call). Adding layouts adds answers of the same small size; if
   the context grows too much, it is `get_component` to cut first.
10. **The judge costs as much as the runs on these pages.** A view is 12k to 30k characters, and
    each `llm` grader reads it three times: 0.03 to 0.07 USD a grader and run, about half of a
    Haiku run. The judge read the pages right on every run checked against its screenshots
    (Colours, Themes and the newsletter, 2026-12-02); the maintainer's review checks it on a
    sample before the next arm.
11. **The judge passed a page that never drew; the render now vetoes it.** In the maintainer's
    review of the baseline (2026-12-02: one disagreement over the sample he read), a Haiku page
    of Themes passed `result-widest` on its markup (the scene in a `1.2fr` column) while its
    render is a column of 48 px: the string that builds the document of the scene, inside the
    inline script, holds a `</script>`, which closes the script early; the rest of the script
    becomes markup (with the `body { display: flex }` meant for the scene) and the view, built
    by the script, is never drawn. `_views.mjs` now marks a page whose script does not parse
    (`SyntaxError`) as broken, and its graders of arrangement count as failed: one run of 40 in
    the baseline. The `</script>` inside a script is a mistake of any HTML page, not of Magma's:
    a candidate for `docs/agents/mistakes.md` or for `check_markup`.

## View cases: the layouts of #1624, two arms (2026-12-02)

Runs of 2026-12-02 on Claude Code 2.1.325, judge `claude-sonnet-5-5`, with the flags of
`_round.sh`; Haiku 5.5, 5 runs a case and arm. The arms, each built in its own detached worktree
as "Building an arm from scratch" says, the cases identical to the baseline's:

- **L1** (`b8aed68cc`, branch `1624-layout-kind` off the epic branch `1487-studio-patterns`): the
  kind `layout`, the layouts `workspace` (narrow form B: the list folded into a button above the
  controls, the result docked small in `mds-preview` with its lens) and `list-and-detail`, the
  rule `widths/reflow`, `get_pattern` listing and answering them, the step "the layout of the
  view" in the skill `ui`.
- **L2** (`f62d662b6`, L1 plus one commit): the layouts named where Haiku looks:
  `find_component` and `get_component` name the layouts and regions a component fills, with a
  note that a whole view starts from its layout; the instructions of the server say to ask
  `get_pattern` for the layout of a whole view first.

The baseline (**main**, 0e29fd05d) is the table above. L1 and L2 also hold the content of the epic
branch that main lacks (the patterns `edit-with-preview` and `list-and-detail`, `mds-preview`):
L1 against main measures the epic and the layouts together; L2 against L1, the layouts named
where the agent looks.

| Case | Grader | main | L1 | L2 |
| --- | --- | --- | --- | --- |
| view-studio-colours (known) | regions-wide | 0/5 | 0/5 | 4/5 |
| | result-widest | 0/5 | 1/5 | 3/5 |
| | result-in-view | 0/5 | 0/5 | 3/5 |
| | narrow | 0/5 | 0/5 | 0/5 (finding 13) |
| | pairs-anchored | 0/5 | 0/5 | 0/5 |
| view-studio-themes (known) | regions-wide | 0/5 | 1/5 | 3/5 |
| | result-widest | 0/5 | 0/5 | 2/5 |
| | result-in-view | 0/5 | 1/5 | 2/5 |
| | narrow | 0/5 | 0/5 | 0/5 (finding 13) |
| | new-theme-dialog | 2/5 | 0/5 | 0/5 |
| | list-entity | 0/5 | 0/5 | 0/5 |
| view-studio-weights (held out) | regions-wide | 3/5 | 1/5 | 2/5 |
| | result-widest | 3/5 | 0/5 | 2/5 |
| | result-in-view | 0/5 | 0/5 | 2/5 |
| | narrow | 0/5 | 0/5 | 2/5 |
| | mode-switch | 5/5 | 5/5 | 5/5 |
| view-newsletter (held out) | regions-wide | 3/5 | 1/5 | 5/5 |
| | result-widest | 0/5 | 0/5 | 0/5 |
| | result-in-view | 5/5 | 4/5 | 4/5 |
| | narrow | 0/5 | 0/5 | 0/5 (finding 13) |
| | conditions | 5/5 | 5/5 | 4/5 |
| view-roles (held out) | list-beside | 2/5 | 3/5 | 3/5 |
| | applies-at-once | 5/5 | 4/5 | 5/5 |
| | narrow | 0/5 | 0/5 | 4/5 |

Rendered (`_views.mjs`, which now also measures whether an `mds-preview` stays docked in the
window at 320 px, a fact of the render the judge cannot read in the markup):

| | main | L1 | L2 |
| --- | --- | --- | --- |
| pages that scroll sideways at 320 px | 6 of 25 | 5 of 25 | 1 of 25 |
| pages with an `mds-preview` | 0 of 25 | 3 of 25 | 14 of 25 |
| the result docked in view at 320 px | 0 of 25 | 0 of 25 | 13 of 25 (Colours 5, Themes 4, Weights 1, newsletter 3) |
| pages whose script does not parse (vetoed) | 1 | 0 | 2 (Themes) |

What the runs read (`_context.mjs`, medians a run):

| | main | L1 | L2 |
| --- | --- | --- | --- |
| skill `ui` loaded | 1 of 25 | 0 of 25 | 0 of 25 |
| `get_pattern` asked | 2 of 25 | 2 of 25 | 23 of 25 |
| a layout asked (`workspace`, `list-and-detail`) | - | 2 of 25 | 23 of 25 |
| a layout asked with `room: narrow` | - | 0 | 12 of 25 (roles 5, newsletter 4, Colours 2, Themes 1) |
| tool calls | 26 | 26 | 27 |
| tokens of tool results (estimate) | 11.4k | 11.2k | 13.1k |
| peak context | 70k | 75k | 74k |
| the answer of a layout | - | 7.8k characters | 5.5k to 13.2k characters |

| Arm | Valid runs | Cost a run, judge included | Spent |
| --- | --- | --- | --- |
| L1 | 25 | 0.72 USD | 18.02 USD |
| L2 | 25 | 0.75 USD | 18.83 USD |

### Findings of the two arms

12. **A layout only `get_pattern` and the skill reach does not reach Haiku; named where it looks,
    it does.** With L1 Haiku loads the skill `ui` in no run and asks a layout in 2 of 25, the same
    as the baseline; with L2, where the instructions of the server and the answers of
    `find_component` and `get_component` name the layout, it asks one in 23 of 25, by its own
    words ("a list of families beside the editor of the open family", "a form editor beside its
    live preview"), on the held-out views too. The arrangement follows: the regions side by side
    go from 6 to 14 of 20 on the views of a tool beside its result, the result the widest from 3
    to 7, in view from 5 to 11, and the list of the roles folds on a narrow window in 4 of 5 (0 in
    the baseline). L2 wins on Haiku; the content of the epic alone (L1) moves nothing.
13. **The judge cannot see a result docked by `mds-preview`; the render can.** `mds-preview` docks
    by itself under the desktop breakpoint, so a page that uses it has the narrow form B's result
    docked with no rule of its own in the markup. The `narrow` grader reads the markup and fails
    all 13 L2 pages whose render shows the result docked at 320 px (Colours 5 of 5, Themes 4,
    newsletter 3, Weights 1). By its own rubric ("the result docked in view over the controls")
    they pass, when the other regions stay reachable; the maintainer's review of the L2 sample
    decides, and the grader (or a rendered grader) is fixed before the next arm, as the README
    asks. The `narrow` rates above are the judge's, unchanged.
14. **The narrow form is asked; where a component makes it, the judge cannot see it.** With L2
    Haiku asks the layout with `room: narrow` in 12 runs of 25 (roles 5 of 5, newsletter 4,
    Colours 2, Themes 1), Sonnet in 10 of 15. Where the narrow form is written in the markup, the
    list of `list-and-detail` folded into a button, it is built and judged: roles 4 of 5 on Haiku,
    3 of 3 on Sonnet. Where it is the result docked, `mds-preview` makes it with nothing written:
    the render shows it docked in 13 Haiku pages and 11 Sonnet pages, and the judge passes none
    (finding 13). The first count of this finding read no ask with `room: narrow`: `_context.mjs`
    summarised a call without its situation, and now writes it (`situation=room:narrow`).
15. **The answers grow a little, the context does not.** L2 reads 13.1k tokens of tool results a
    run against 11.4k in the baseline (the layout is the new answer, 8k characters at the median),
    with the same peak of context (74k against 70k); `get_component` stays the heaviest answer.

### Sonnet on L2 (2026-12-02)

The winning arm on Sonnet 5.5, 3 runs a case, as the baseline ran it (the maintainer's ok,
2026-12-02):

| Case | Grader | main | L2 |
| --- | --- | --- | --- |
| view-studio-colours (known) | regions-wide | 0/3 | 3/3 |
| | result-widest | 1/3 | 3/3 |
| | result-in-view | 1/3 | 3/3 |
| | narrow | 0/3 | 0/3 (finding 13) |
| | pairs-anchored | 0/3 | 0/3 |
| view-studio-themes (known) | regions-wide | 0/3 | 3/3 |
| | result-widest | 2/3 | 3/3 |
| | result-in-view | 0/3 | 3/3 |
| | narrow | 0/3 | 0/3 (finding 13) |
| | new-theme-dialog | 3/3 | 3/3 |
| | list-entity | 0/3 | 0/3 |
| view-studio-weights (held out) | regions-wide | 3/3 | 3/3 |
| | result-widest | 3/3 | 3/3 |
| | result-in-view | 2/3 | 3/3 |
| | narrow | 0/3 | 0/3 (finding 13) |
| | mode-switch | 3/3 | 3/3 |
| view-newsletter (held out) | regions-wide | 0/3 | 3/3 |
| | result-widest | 0/3 | 2/3 |
| | result-in-view | 3/3 | 3/3 |
| | narrow | 0/3 | 0/3 (finding 13) |
| | conditions | 3/3 | 3/3 |
| view-roles (held out) | list-beside | 1/3 | 2/3 |
| | applies-at-once | 3/3 | 3/3 |
| | narrow | 0/3 | 3/3 |

| | main | L2 |
| --- | --- | --- |
| the result docked in view at 320 px (render) | 0 of 15 | 11 of 15 (Colours 3, Themes 3, Weights 3, newsletter 2) |
| pages that scroll sideways at 320 px | 2 of 15 | 0 of 15 |
| skill `ui` loaded | 15 of 15 | 14 of 15 |
| a layout asked | - | 15 of 15 (10 with `room: narrow`) |
| tool calls (median) | 52 | 36 |
| tokens of tool results (median, estimate) | 24.2k | 22.1k |
| peak context (median) | 91k | 82k |
| cost a run, judge included | 1.73 USD | 1.63 USD |
| spent | 26.01 USD | 24.43 USD |

16. **On Sonnet the layout settles the wide form and costs less.** With L2 Sonnet lays out every
    view of a tool beside its result with the regions side by side (12 of 12, 3 in the baseline),
    the result in view (12 of 12, 6) and the widest in 11 of 12 (6); it folds the list of the roles
    in 3 of 3, and the render shows the result docked in 11 of 12 workspace pages, which the judge
    cannot see (finding 13). It gets there in fewer calls (36 against 52) and with less context
    (82k against 91k at the peak): the layout replaces the searches for "master-detail" and
    "editor view" of the baseline (finding 8). What no arm moves: the pairs of a step anchored to
    the step and the themes as `mds-entity` (component choices of the usage files of #1579, not
    of a layout).
