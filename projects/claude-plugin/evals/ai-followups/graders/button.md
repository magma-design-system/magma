---
# The follow-up of an AI answer is an action: mds-button.
type: regex
pattern: '<mds-button\b'
flags: i
match: contains
target:
  source: file
  path: index.html
---
