---
# The page was written with Magma components.
type: regex
pattern: '<mds-[a-z]'
flags: i
match: contains
target:
  source: file
  path: index.html
---
