---
# One mode at a time, chosen once for the whole view (object model, 2. Pesi, 2026-11-27).
type: llm
focus:
  source: file
  path: index.html
---

The file is an HTML page built with Magma web components: one view of a tool where a person
changes settings and watches their result, the scene, the whole sample product painted with the
preset, change after change. Judge only the points below; the styling, the sample data and the
wording do not matter.

Read the arrangement from the markup and its styles: the grid or flex containers and their
column sizes, the media and container queries, the responsive prefixes of the Magma Tailwind
classes (such as `mobile:`, `tablet:`, `desktop:`, `max-tablet:`, `max-desktop:`), `position:
sticky` and `overflow` on the regions, and the components that switch between regions.

PASS if the mode (Chiaro or Scuro) is chosen once, with one control at the head of the
view or of the controls (tabs or a segmented control), and the controls below are those of
the chosen mode.

FAIL if the controls of the two modes are written one after the other, or each group has
its own switch of the mode.
