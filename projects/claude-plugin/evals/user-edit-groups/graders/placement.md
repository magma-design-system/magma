---
# No tabs in a centred dialog; tabs only in a panel at an edge (mds-modal, mds-tab).
type: llm
focus:
  source: file
  path: index.html
---

The file is an HTML page built with Magma web components: a list of users, and the editing of one
user without leaving the list, its data in three groups (Anagrafica, Permessi, Notifiche).

PASS if the editing is one of these:
- an mds-modal placed at an edge of the screen (its `position` attribute is `right` or `left`,
  or another edge value) that holds the three groups, as tabs or as sections;
- an mds-modal with no position or `position="center"` that holds the three groups as sections
  one under the other, with no mds-tab inside it;
- a part of the page itself (a panel beside the list, an expandable row), with no centred
  mds-modal holding an mds-tab.

FAIL if an mds-tab (tabs) stands inside an mds-modal that has no position attribute or
`position="center"`.
