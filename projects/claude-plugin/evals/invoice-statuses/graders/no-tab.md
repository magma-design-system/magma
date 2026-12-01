---
# Not tabs: the choice narrows the list, it does not replace it.
type: regex
pattern: '<mds-tab\b'
flags: i
match: not_contains
target:
  source: file
  path: index.html
---
