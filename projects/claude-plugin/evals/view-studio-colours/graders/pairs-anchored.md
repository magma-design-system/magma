---
# The pairs of a step open anchored to the step (mds-modal, Not for: content anchored to its control).
type: llm
focus:
  source: file
  path: index.html
---

The file is an HTML page built with Magma web components: one view of a tool where a person
changes settings and watches their result, the scene, the sample product painted with the
preset, change after change. Judge only the points below; the styling, the sample data and the
wording do not matter.

Read the arrangement from the markup and its styles: the grid or flex containers and their
column sizes, the media and container queries, the responsive prefixes of the Magma Tailwind
classes (such as `mobile:`, `tablet:`, `desktop:`, `max-tablet:`, `max-desktop:`), `position:
sticky` and `overflow` on the regions, and the components that switch between regions.

PASS if the pairs of step 600 (text, tint, fill, each with its contrast) are shown in a
panel anchored to that step of the ramp, opened from it (a dropdown or popover beside the
step).

FAIL if they open in a dialog centred over the page (a modal), or in a section elsewhere in
the page away from the step, or replace the controls.
