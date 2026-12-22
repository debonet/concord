# Specification Inclusion Expansion

Statement ids: complete

* {#s-3vhy40 <arch,m-5err3p} The
  id is an `s` or `m` id, or a label reference to a labelled placeholder
  of either type in the same spec, as in `{s-?rule1}`, and carries no
  stamp.
* {#s-lqyq1i <arch} **No stamp, no re-derive.** An inclusion is never stamped and
  is never named in (16) or (17). 
* {#s-bbaxpr <arch} **Malformed inclusions.** An inclusion is malformed when it is
  not in the form above; when it names a line of a type other than `s`
  and `m`, an id no marker holds or one held at more than one place, or a
  label no placeholder of its type in its spec carries; when it names its
  own statement or a line its statement's root list also names; or when
  it lies on a cycle of root references (Malformed root lists).
  