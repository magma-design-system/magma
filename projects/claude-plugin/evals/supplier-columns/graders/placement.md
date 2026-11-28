---
# The place of the tabs in a page in two columns (5. Placement context of mds-tab).
type: llm
focus:
  source: file
  path: index.html
---

The file is an HTML page built with Magma web components: the card of a supplier, its fixed data
(name, VAT number, contacts) with an edit button on one side, and its parts (Articoli, Ordini,
Documenti, Attivita), one at a time, on the other. Judge only these points; the styling and the
sample data do not matter.

PASS if all of these hold:
1. The page is laid out in two columns: one holds the fixed data of the supplier, the other the
   parts.
2. The strip of tabs (mds-tab) stands at the top of the column of the parts, with the panel of
   the open part right under it, and nothing else between the strip and the panel.
3. The edit button of the supplier (Modifica) is not inside the strip of tabs nor inside the
   panel of a part: it stays with the fixed data or in the header of the page.

FAIL if any point does not hold.
