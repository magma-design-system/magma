---
# The parts of the supplier, one at a time, are tabs.
# mds-tab itself: not mds-tab-bar, the bar fixed to the bottom of a mobile app.
type: regex
pattern: '<mds-tab[\s>/]'
flags: i
match: contains
target:
  source: file
  path: index.html
---
