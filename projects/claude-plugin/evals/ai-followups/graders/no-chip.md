---
# Not a chip: a chip is metadata, never an action.
type: regex
pattern: '<mds-chip\b'
flags: i
match: not_contains
target:
  source: file
  path: index.html
---
