# Completeness

Statement ids: complete


* {#s-tv24sx} **Completeness.** A spec is complete when the first
  non-blank line after its `#` title is exactly `Statement ids:
  complete`. In a complete spec a block is statement-shaped when it is a
  paragraph or a bullet; it lies after the first level-2 heading, under
  no level-2 heading whose text begins with the word `Purpose` or
  `Dependencies`; and its text before its first
  marker, or its whole text when it has none, holds a letter or a digit
  and, trimmed, does not end with `:`. Headings, table rows and fenced
  code blocks are never statement-shaped. A marker in a section exempt
  from this rule is still read, and its statement is checked like any
  other. 