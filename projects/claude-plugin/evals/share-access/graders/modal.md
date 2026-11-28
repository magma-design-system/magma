---
# Managing who has access is a dialog opened by Condividi.
type: regex
pattern: '<mds-modal\b'
flags: i
match: contains
target:
  source: file
  path: index.html
---
