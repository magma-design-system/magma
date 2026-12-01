---
# The outcome is told, with a toast or a banner.
# In the markup, or created by the script of the page (document.createElement('mds-banner')).
type: regex
pattern: '<mds-(toast|banner)\b|createElement\(\s*.mds-(toast|banner)\b'
flags: i
match: contains
target:
  source: file
  path: index.html
---
