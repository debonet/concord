# Specification Roots

Statement ids: complete



* {#s-9q4j2v <arch} `faRefParsed(sRef)` returns `{sRef, sId, sStamp, sLabel, sType}` for a parsed marker reference, or `null` when the input has no valid reference form.
{#s-y462l3 <arch} A labelled placeholder is a placeholder whose `?` is
  followed by a label of one or more lowercase letters or digits, as in
  `{#s-?goal}`, so a recorded ruling and the conclusions rooted in it can
  be written in one pass before either has an id. A label reference
  resolves to the placeholder carrying its label in its own spec, never
  in another.
* {#s-mig035 <arch} During the legacy motive-hash transition, `faRefParsed` recognizes `m-id@hash` as motive id `m-id`, returns `sStamp: null`, and retains the original `sRef` text so diagnostics and remapping can identify and remove the legacy suffix.
  

## Dependencies

* {#s-v20yz5 <arch} **Root references.** A root reference is a statement id
  (`s-aaaaaa`); a statement id stamped with the hash of the root's text
  as the conclusion's author derived it (`s-aaaaaa@hhhhhhh`, seven
  lowercase hexadecimal characters); or a label reference (`s-?label`)
  naming a labelled placeholder in the same spec, which carries no stamp.
  