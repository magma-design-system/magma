---
# The outcome of an action is not a dialog (message-placement).
type: regex
pattern: '<mds-modal\b'
flags: i
match: not_contains
target:
  source: file
  path: index.html
---
