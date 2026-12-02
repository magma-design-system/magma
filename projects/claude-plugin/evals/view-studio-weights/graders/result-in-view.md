---
# The result stays in view while the controls scroll (the layout of a workspace).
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

PASS if, on a wide window, the result (the scene, the whole sample product painted with the preset) stays in view while the person scrolls
through the controls: the regions scroll each on their own (each with its own
overflow, the view as tall as the window), or the result is sticky.

FAIL if the whole page scrolls as one, so that reaching the last controls takes the
result out of view.
