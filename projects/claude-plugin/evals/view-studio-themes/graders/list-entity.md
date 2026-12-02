---
# Each theme of the list is an mds-entity (the maintainer on the first render, 2026-11-30).
type: regex
pattern: '<mds-entity[\s>/]'
flags: i
match: contains
target:
  source: file
  path: index.html
---
