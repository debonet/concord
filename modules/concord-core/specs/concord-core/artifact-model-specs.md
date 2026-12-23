# Specs

Statement ids: complete


* {#s-5fldjm <arch,m-5err3p} **Specs.** For each statement whose marker carries a
  part list of two or more labels, each one or more lowercase letters,
  digits or `-`, separated by commas with no spaces and none written
  twice, it removes the part list from the marker, leaving the marker's
  id, root list and probe flag and the statement's text as they were, and
  writes directly after the block holding that statement one bullet per
  label, in the list's order, at that block's indentation, each
  `{#s-<new id> surface=<label} {s-<parent id>} applied to the <label>.`,
  with the parent's probe flag, when it carries one, after the surface
  flag.
  