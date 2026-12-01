---
# A dialog that manages a short list: changes hold at once, Fatto alone (mds-modal, 5. Placement context).
type: llm
focus:
  source: file
  path: index.html
---

The file is an HTML page built with Magma web components: a shared document whose Condividi
button opens the management of who can see it (add a person by email, change the role of those
who have access, remove them), shown open with three people. Judge only these points.

PASS if all of these hold:
1. The management is inside an mds-modal.
2. The field to add a person stands at the top of the dialog, with its own button to add.
3. Each person with access has a control for the role (Lettore or Editor) and a way to remove
   them, in the row of that person.
4. The end of the dialog does not hold a pair Annulla and Salva (or Cancel and Save): it holds a
   single closing button such as Fatto, Chiudi or Done, or nothing besides the close X of the
   dialog.

FAIL if any point does not hold.
