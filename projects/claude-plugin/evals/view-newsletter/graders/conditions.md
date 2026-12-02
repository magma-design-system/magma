---
# The conditions of the result sit with the result (edit-with-preview, conditions in its head).
type: llm
focus:
  source: file
  path: index.html
---

The file is an HTML page built with Magma web components: one view of a tool where a person
changes settings and watches their result, the preview of the newsletter as citizens receive it,
change after change. Judge only the points below; the styling, the sample data and the wording
do not matter.

Read the arrangement from the markup and its styles: the grid or flex containers and their
column sizes, the media and container queries, the responsive prefixes of the Magma Tailwind
classes (such as `mobile:`, `tablet:`, `desktop:`, `max-tablet:`, `max-desktop:`), `position:
sticky` and `overflow` on the regions, and the components that switch between regions.

PASS if the choice between seeing the preview as on a computer or as on a phone is a
control at the head of the preview (tabs or a segmented control), with the preview.

FAIL if that choice is among the fields of the issue, or at the foot of the page, or
missing.
