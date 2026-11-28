---
# No status written as a chip.
type: regex
pattern: '<mds-chip\b[^>]*\blabel=\"(In istruttoria|Approvata|Respinta)\"'
flags: i
match: not_contains
target:
  source: file
  path: index.html
---
