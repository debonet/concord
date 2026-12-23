# Artifact Model

Statement ids: complete



{#s-6dpng1 <arch,m-cujcht} **The flag.** An assigned statement marker may end with one space and
  `not-yet-implemented`, after its root list and `probe` flag when
  present, as `{#s-xxxxxx not-yet-implemented}` or
  `{#s-xxxxxx <m-yyyyyy probe not-yet-implemented}`.
  The flag is marker metadata and does not change the statement's text hash;
  it cannot appear on a placeholder.


* {#s-b1flmr <s-mrxt8t} **Required headings are ordinary.** A heading or a line
  whose text begins with the word `Required`, and the blocks after it, are
  read as any other heading, paragraph or bullet: a backticked token
  opening a bullet there is statement text like any other, and in a
  complete spec such a bullet is statement-shaped by the rule of
  Completeness (Statement ids, below).
* {#s-gry2es} **Statement markers.** A statement id is `s-` followed by
  six characters, each a lowercase letter or a digit, and a spec marks a
  statement by writing `{#s-xxxxxx}` at the statement's start, as in
  `* {#s-xxxxxx} A closing dialog closes only itself.` Any `{#s-` in a
  spec outside a backtick code span and a fenced code block is read as a
  marker, well formed or not. A marker is `{#`, an id part, an optional
  root list (Statement roots, below), an optional surface flag (Derived
  statements, below), an optional probe flag (Probe flags, below), an
  optional
  `not-yet-implemented` flag (Not-yet-implemented statements, below) and
  `}`. A placeholder cannot carry the `not-yet-implemented` flag. A marker is malformed when
  its id part is neither `s-` followed by six lowercase letters or
  digits nor a placeholder's; when it has no closing `}`; when it sits
  in a heading; or when the statement it covers is empty. A
  `{#s-` inside a code span or a fenced code block is not a marker and is
  statement text.
* {#s-ilmml1} **The statement a marker covers.** Outside fenced code
  blocks a spec splits into blocks: a heading line; a table row, a line
  opening `|`; a bullet, from a line opening with optional indentation,
  then `*`, `-`, `+`, or digits followed by `.` or `)`, then a space,
  through the lines after it up to the next blank line, bullet, heading,
  table row or fence; and a paragraph, any other run of non-blank lines
  up to the same boundaries. A marker covers the text of its block from
  just after the marker up to the block's next marker or, when none
  follows, the block's end. A block's text excludes a bullet's
  indentation and list marker and, on every line of a blockquote, its
  leading `>` characters; text in a block before its first marker is
  covered by no marker.
* {#s-ixasv4 <m-5err3p} **Inclusions.** A statement's text may include another line
  by an inclusion: `{`, that line's id, and `}`, written anywhere in the
  text, as in `{s-xxxxxx} applied to the browser`. 
* {#s-m3nvmc <arch} The surface flag is
  part of the marker, not of its statement's text, so adding, changing or
  removing it never changes its statement's hash.
* {#s-m69cme <arch} Each new id is minted as Assigning ids mints one.
* {#s-mijuu3} **Duplicate ids.** An id marked at two or more places, in
  one spec or in several, is a duplicate, and diagnostics reports every
  place that marks it.
* {#s-mm67bx <arch} A backtick run with no matching run before its block ends
  opens no code span.

* {#s-ptc52y <arch} **The flag.** A marker may end with one space and the word
  `probe` directly before its closing `}`, after its root list when it
  carries one, as in `{#s-xxxxxx probe}` and `{#s-xxxxxx <arch probe}`.
  It marks a Real-process probe.
  Wherever a rule above places the closing `}` directly after a root list,
  the flag may stand between them.
* {#s-qln1ta} **The text hash.** A statement's text is normalised by
  collapsing every run of whitespace, line breaks included, to one space
  and trimming both ends; nothing else changes, so backticks, bold and
  punctuation count. Its hash is the first seven characters of the
  lowercase hexadecimal SHA-1 of the normalised text's UTF-8 bytes, a
  statement's inclusions replaced first (Derived statements, below). So
  rewrapping or reindenting a statement keeps its hash, and any other
  edit to its text changes it.
* {#s-r1opde <arch} The probe flag is part of the marker, not of its statement's
  text, so adding or removing it never changes its statement's hash.

{#s-vwf1wr <arch} A statement whose marker carries the flag is a probe
  statement.
* {#s-xo5d9n <arch} A surface flag with an empty label, a label in any other
  form, or more than one label is malformed, reported in (6).
* {#s-yallh6 <arch} The same characters in a line of any other type, or in text
  no marker covers, are plain text.



{#s-yt94mj <arch,m-ulzcp5,m-tpuy30} An `i` line marker does not accept a target list.
* {#s-g8r0ur <m-p5u7hb,m-2xr2e6} **Implementation content hashes.** Each implementation file linked to an `i` line has
  a content hash, the first seven lowercase hexadecimal characters of the
  SHA-1 of the UTF-8 bytes of the normalized contents of source regions
  whose effective `@checks` set names that `i` line. A header `@checks`
  reference contributes the whole file. For a file-wide `@checks` read through
  a `.concord` sidecar, Concord uses the artifact's raw-byte hash. If several
  source regions in one file name the check, Concord hashes their normalized
  source text in source order.



* {#s-ytmdql <arch} A line opens no fence when its start lies inside a backtick
  code span: a run of one or more backticks in a block, matched by the
  next run of exactly the same length in the same block, the span's text
  running between them across line breaks. 