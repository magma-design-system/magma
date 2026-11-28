---
# The status of a record is an mds-badge.
type: regex
pattern: '<mds-badge\b'
flags: i
match: contains
target:
  source: file
  path: index.html
---
