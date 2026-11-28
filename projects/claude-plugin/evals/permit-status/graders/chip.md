---
# The categories of a record, its metadata, are chips.
type: regex
pattern: '<mds-chip\b'
flags: i
match: contains
target:
  source: file
  path: index.html
---
