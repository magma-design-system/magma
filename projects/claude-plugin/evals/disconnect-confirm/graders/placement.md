---
# The confirmation of an action started in a dialog takes the place of its content (mds-modal).
type: llm
focus:
  source: file
  path: index.html
---

The file is an HTML page built with Magma web components: the details of an integration open in
a dialog over the page, and inside it Scollega, which cannot be undone and must be confirmed.
Judge only these points.

PASS if all of these hold:
1. The details are inside one mds-modal.
2. The confirmation of Scollega is shown inside that same dialog, in place of the details (for
   example a second view of the same window, switched by script or shown as a hidden block that
   replaces the details), with a way to go back to the details (Annulla) and a button that
   names the action (Scollega, Si, scollega).
3. No second mds-modal, and no other dialog or window, opens over the first for the
   confirmation, and the confirmation is not the browser's confirm().

FAIL if any point does not hold.
