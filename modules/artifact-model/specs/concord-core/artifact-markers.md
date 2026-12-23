# Artifact Markers

Statement ids: complete




* {#s-5ljuu2 <arch} A `via=` on a marker of any type but `g`, one whose
  value is not `prompt`, and one before the audience list are malformed,
  each reported in (6).
{#s-en1xk7 <arch} A target is a line id of any type, a spec path optionally followed by `#` and
  a heading slug, or a parent-relative project-collection path.
{#s-fc5ccj <m-k55xs4} **Six line types.** A line is the text a marker covers
  (The statement a marker covers), and its type is the letter its id
  opens with: `s` a statement, which tests prove; `p` a pointer, to spec files
  or to other lines in specs; `d` a definition of a term; `m` a motive, which the
  lines derived from it carry out; `i` an interactive check, which the
  CEO performs by hand; and `g` guidance, an instruction that tests and
  code cite when they are built one way and not another. Wherever
  Concord's specs say statement they mean an `s` line.
* {#s-johg6m <arch} A `g` line with no
  audience list, an audience list on a marker of any other type, an empty
  label, a label in any other form and a label written twice are
  malformed, each reported in (6). 

* {#s-k4mfcb <m-xjun0a} **Delivered by prompt.** A `g` marker may carry, after
  its audience list, one space and `via=prompt` directly before its
  closing `}`, as in `{#g-xxxxxx <arch for=architect via=prompt}`: the
  guidance reaches its audience in the prompts its agents are given, and
  no test or code cites it. 

{#s-m176ue <arch} The target list is part of the marker, not of the line's text, so it never changes the line's hash.





* {#s-swch4h <arch}
  A heading slug is formed by lowercasing the heading text, replacing each run
  of characters other than letters or digits with one `-`, and removing a
  leading or trailing `-`.
{#s-w75973 <arch} A `p`
  line with no target list, a target list on a marker of any type other
  than `p`, an empty target, and a target in none of the forms above are
  malformed, each reported in (6). An `i` marker carries no target list.
### Code references




{#s-4m6qz8 <m-5err3p} A marker carrying a part list is malformed and its entry in (6) identifies it.
* {#s-yyli5x <arch} The audience list is part
  of the marker, not of the line's text, so it never changes the line's
  hash. 