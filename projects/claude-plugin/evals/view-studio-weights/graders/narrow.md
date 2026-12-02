---
# The form of the view on a narrow window (the narrow form a layout gives, required).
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

PASS if the markup gives the view a form for a narrow window (a phone, under 768 px) in
which every region stays reachable and the result can be seen while working: one
region at a time with a control that switches between them (a bar of tabs, a select,
a folded list), or the result docked in view over the controls.

FAIL if nothing in the markup changes the view on a narrow window; or the regions stay
side by side there; or they are only stacked into one long column, the result under
all the controls; or a region is hidden on a narrow window with no way to reach it.
