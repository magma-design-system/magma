---
# A task done once in four ordered steps is an mds-stepper-bar.
type: regex
pattern: '<mds-stepper-bar\b'
flags: i
match: contains
target:
  source: file
  path: index.html
---
