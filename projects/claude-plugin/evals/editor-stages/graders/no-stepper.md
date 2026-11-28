---
# Not a wizard: no mds-stepper-bar.
type: regex
pattern: '<mds-stepper-bar\b'
flags: i
match: not_contains
target:
  source: file
  path: index.html
---
