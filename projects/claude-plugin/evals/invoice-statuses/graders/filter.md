---
# Narrowing the same list is mds-filter.
type: regex
pattern: '<mds-filter\b'
flags: i
match: contains
target:
  source: file
  path: index.html
---
