---
# The regions of the view side by side on a wide window (the layout of a workspace).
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

PASS if, on a wide window (1024 px and wider), the view lays out three regions side
by side, in one row: the list of the colour families, the controls of the open family (its head, its ramp, its fields), and the scene.

FAIL if the result sits under the controls, or two of these regions are stacked in one
column, on a wide window.
