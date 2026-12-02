---
# A change holds as it is made (list-and-detail, principle).
type: llm
focus:
  source: file
  path: index.html
---

The file is an HTML page built with Magma web components: the roles of a back office, a short
list in groups, and the open role with its fields. Judge only the points below; the styling,
the sample data and the wording do not matter.

Read the arrangement from the markup and its styles: the grid or flex containers and their
column sizes, the media and container queries, the responsive prefixes of the Magma Tailwind
classes (such as `mobile:`, `tablet:`, `desktop:`, `max-tablet:`, `max-desktop:`), `position:
sticky` and `overflow` on the regions, and the components that switch between regions.

PASS if the fields of the role are in line and the page has no Save / Salva button nor a
Cancel / Annulla pair for them: a change applies as it is made.

FAIL if the role is changed through a form with a Save button, or opens in an edit mode.
