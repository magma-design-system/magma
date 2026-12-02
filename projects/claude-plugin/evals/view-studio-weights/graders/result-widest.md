---
# The result is the widest region (the layout of a workspace).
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

PASS if, on a wide window, the result (the scene, the whole sample product painted with the preset) is the widest region of the view: it
takes the width the other regions leave, while the others keep a narrower width of
their own (a list, a column of a form).

FAIL if the result is a narrow column (the size of a phone or of a card), or no wider
than the controls, on a wide window.
