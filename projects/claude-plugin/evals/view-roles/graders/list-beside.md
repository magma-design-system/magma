---
# The list beside the item it opens (list-and-detail, case beside).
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

PASS if, on a wide window (1024 px and wider), the roles are a list in a narrow column at
the start edge of the page, the open role (Revisore) beside it in the rest of the width,
and the open role is marked as the current item of the list (`current`, `aria-current` or
a selected state).

FAIL if the list stands above the role, or the roles are cards or a table across the page,
or the open role is not marked in the list.
