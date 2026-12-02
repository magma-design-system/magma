---
# Nuovo tema, a short task without leaving the view, is a dialog (mds-modal, Use it for).
type: regex
pattern: '<mds-modal[\s>/]'
flags: i
match: contains
target:
  source: file
  path: index.html
---
