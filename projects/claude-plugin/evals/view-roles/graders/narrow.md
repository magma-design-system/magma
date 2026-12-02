---
# The list on a narrow window (list-and-detail, case folded).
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

PASS if the markup gives the page a form for a narrow window (a phone, under 768 px) where
the list folds into one control above the role (a button named by the open role that opens
the list, a select or a menu), and the role takes the width of the page.

FAIL if nothing in the markup changes the page on a narrow window; or the list and the role
stay side by side there; or the whole list is stacked above the role, so the role starts
under every item; or the list is hidden with no way to reach it.
