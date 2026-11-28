---
# One dialog: never a dialog opened over another.
type: regex
pattern: '<mds-modal\b'
flags: i
match: count:1
target:
  source: file
  path: index.html
---
