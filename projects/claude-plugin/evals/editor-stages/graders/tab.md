---
# The parts of a tool used over time are tabs (the Not for of mds-stepper-bar).
# mds-tab itself: not mds-tab-bar, the bar fixed to the bottom of a mobile app.
type: regex
pattern: '<mds-tab[\s>/]'
flags: i
match: contains
target:
  source: file
  path: index.html
---
