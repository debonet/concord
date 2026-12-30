# Diagnostic root sections

Statement ids: complete

## Purpose

Render diagnostic sections for derivation roots and motive findings.

## API

* {#p-d1agn2 >modules/concord-core/specs/diagnostic-rendering.md} Shared section-rendering and report-composition contract.

## Observable Behaviour

* {#s-vuafgp <m-v3tpo3} The report does not list a resolving root reference merely because it lacks a content-hash stamp.
* {#s-4yxcnx <m-bb0qm9} **Underived-motive remediation.** When the underived-motives section is nonempty, it tells the agent to classify each motive: mark a superseded motive with a valid `superseded-by=m-…` attribute; remove a useless motive with `concord remove`; derive a specification before implementing a motive that is not yet implemented; and, for an already implemented motive, create replacement specification statements rooted in the motive and retarget the evidence without editing existing statements.
* {#s-cn2j53 <arch} **Malformed root lists (13).** Each malformed root list is
  reported with its spec, line, marker and what is wrong with it.
* {#s-fm2sqk <arch} **Roots (14).** Each root is reported with its spec, line
  and id, then each conclusion with its spec, line, id or the word
  `placeholder`, and whether it is satisfied, then `covered` or the count
  of its conclusions satisfied out of all of them.
* {#s-8zgyjt <arch} **Arch roots (15).** Each line whose root list holds `arch`, a
  decision made wholly or partly on the CEO's behalf for him to ratify or
  overrule, is grouped by spec and reported with the line, id, opening words
  and each root reference beside `arch`.
* {#s-rnxbde <arch} **Stale root references (16).** Under a re-derive heading, each
  stale reference is reported with the conclusion's spec, line and id, the
  root's id and both hashes.
* {#s-qmf2lg <m-4til6h} **Surfaces are shown.** (14) and `--root` give, beside
  each conclusion whose marker carries a surface flag, that flag's label,
  so each root shows the surfaces its derived statements state it for.
  {#s-efoflb <arch} The label is printed as `surface=<label>`, as in
  `surface=browser`.
* {#s-erendz <m-k55xs4} **Underived motives.** Beside the other lists Concord
  reports (24) each motive from which no line is derived, naming the
  spec, the line, the id and its opening words. 

## Dependencies

* `specs/specification-roots.md` defines root and conclusion relationships.
* `specs/diagnostic-rendering.md` defines how sections are composed into the command report.
