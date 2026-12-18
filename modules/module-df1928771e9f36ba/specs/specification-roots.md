# Specification roots

Statement ids: complete

## Purpose

Resolve specification and motive roots and expose their derivation relationships.

## API

* {#s-m9rz74 <arch} `faRootRefs(aModel)` returns the model's root-reference and statement-inclusion relationships as `{vaList, vaInclusion}`.
* {#s-rq89wb <arch} `faRoots(aModel, asIdProved)` returns `{fbSatisfied, alistForMarker, vaInclusion, asMarkerRoot, vaRootBad, vaRoot, vaArch, vaRederive, vaUnstamped}`.
* {#s-mr4w8q <arch} `fasIdProved(aModel)` returns a `Set` of specification IDs attached to the statements of `aModel.vaCallTest`.
* {#s-8kf2td <arch} When one spec contains duplicate root labels, `faRoots` reports each duplicated placeholder as malformed and resolves no reference to that label.
* {#s-9ydh4c <arch} `fvaRootBad(aRootRefs, vaMarker)` returns malformed root-list and inclusion records with their source path, line, written text, reason, and id-absence flag, including duplicate root labels, sorted by path and line.
* {#s-w3g8d1 <arch} `fvaRefEntry(vaListValid)` returns one `{sPath, aMarker, aRef}` record for each reference in the valid root lists, preserving list and reference order and taking `sPath` from its owning marker.
* {#s-95p3cr <arch} `favaConclusionForRefs(vaRefEntry, vaInclusion)` returns a `Map` from each marker to its unique concluding markers, and `fasMarkerRoot(aRootRefs)` returns the `Set` of marker roots in those root references.
* {#s-4gd2xy <arch} `faRootForMarker(marker, conclusionMap, fbSatisfied)` returns `{sPath, aMarker, vaConclusion, cSatisfied, bCovered}`, where each `vaConclusion` entry is `{aMarker, bSatisfied}`.
* {#s-q2g7k8 <arch} `fabSatisfiedForMarker(conclusionMap, provedIds, ownSatisfiedSet)` returns `fbSatisfied(marker) => boolean`; for an `s` marker, satisfaction requires its id to be proved or the marker to be in `ownSatisfiedSet`, and otherwise requires every concluding marker to be satisfied recursively.
* {#s-9q4j2v <arch} `faRefParsed(sRef)` returns `{sRef, sId, sStamp, sLabel, sType}` for a parsed marker reference, or `null` when the input has no valid reference form.
* {#s-5w8r1c <arch} `favaMarkerForLabel(vaMarker)` returns a `Map` used to resolve labeled references to their marker records.
* {#s-3m6k9d <arch} `faTargetForLabel(aRef, aMarker, aCtx)`, `faTargetForRefId(aRef, aCtx)`, and `faTargetForRef(aRef, aMarker, aCtx)` return validated targets as `{aTarget, sIdRetyped, sReason}`.
* {#s-8f2n5x <arch} `fsReasonForForm(vsEntry)` returns the invalid-form reason string or `null` when the entry is valid.
* {#s-1c7v4m <arch} `faListForMarker(aMarker, aCtx)` returns `{aMarker, bArch, nArch, vaRef, sReason, sReasonBase, bIdAbsent}` for the marker's root list.
* {#s-6p3k8a <arch} `faInclusionResolved(aIncl, aMarker, aCtx, asTargetList)` and `fvaInclusionForMarker(aMarker, aCtx, aList)` resolve statement inclusion references.
* {#s-2r9d5w <arch} `faRootRefsCycleMarked(vaList, vaInclusion)` returns `{vaList, vaInclusion}` with cyclic root and inclusion relationships classified; `faRootRefs(aModel)` applies that classification to its returned relationships.
* {#s-v20yz5 <arch} **Root references.** A root reference is a statement id
  (`s-aaaaaa`); a statement id stamped with the hash of the root's text
  as the conclusion's author derived it (`s-aaaaaa@hhhhhhh`, seven
  lowercase hexadecimal characters); or a label reference (`s-?label`)
  naming a labelled placeholder in the same spec, which carries no stamp.
  {#s-y462l3 <arch} A labelled placeholder is a placeholder whose `?` is
  followed by a label of one or more lowercase letters or digits, as in
  `{#s-?goal}`, so a recorded ruling and the conclusions rooted in it can
  be written in one pass before either has an id. A label reference
  resolves to the placeholder carrying its label in its own spec, never
  in another.
* {#s-gymqyq <m-2bla2f} **Roots and conclusions.** A statement named by a
  resolving root reference is a root, and the statement whose marker holds
  that reference is one of its conclusions. {#s-6p2zp4 <m-2bla2f} A statement is
  satisfied when a test proves it, or when it is a root and every one of
  its conclusions is satisfied; a root is covered when every one of its
  conclusions is satisfied. {#s-5i1owy <m-2bla2f} A root is never reported as an
  unproved statement, covered or not; its unsatisfied conclusions are.
* {#s-8haq5h <m-ert2k3} **Roots are optional.** A statement with no root
  list, a placeholder included, is never reported for lacking one, in any
  list or any run, in a complete spec as in any other.
* {#s-4qzv8p <m-3l97ra,m-k55xs4} **A quoted ruling requires tests through the lines derived from it.** A human ruling recorded verbatim as a motive is satisfied only when at least one statement derives from it and every derived statement is satisfied; an underived ruling is reported in (24) and, in a complete spec, causes that spec's run to fail.
  {#s-cp0cte <m-3l97ra} The word `arch` in a root list names no statement and
  makes nothing a root; a statement whose root list is `arch` alone is a
  conclusion with no recorded root, and is reported as unproved until a
  test proves it.
* {#s-gq9hu3 <arch} A label carried by two
  placeholders in one spec is malformed at both, and no label reference
  resolves to either. 
* {#s-lkfk0g <arch} No reference in a malformed root list
  resolves, and a malformed root list does not make its marker malformed.
* {#s-jie6z5 <arch} **Re-derive.** A stamped reference is stale when its stamp
  differs from its root's current hash: the root's text has changed since
  the conclusion was derived from it, and the conclusion must be derived
  again and its stamp replaced with the hash `--hash` prints for the root.
  A resolving reference with no stamp is unstamped. Neither is malformed.
* {#s-88vyl6 <arch} **Unstamped root references (17).** Each unstamped reference is
  reported with the spec, line, conclusion id and root id.
  {#s-sfuntg <arch} With no
  argument it reports all five over the whole tree and exits 0.
  {#s-n8uc4k <arch} It exits non-zero when (13) holds an
  entry for that spec, a malformed root list or a malformed inclusion in it; (14), (15), (16) and (17) never
  change the exit code.
* {#s-1f2z8r <arch} **The root query.** `--root <id>` prints the root's spec
  and line, then one line per conclusion as (14) gives it, then `covered`
  or the count satisfied, and exits 0; for a marked statement that is no
  root it says the statement has no conclusions and exits 0; for an id no
  spec marks, or a duplicate id, it names the problem on stderr, prints
  nothing on stdout and exits non-zero. {#s-8wn2ou <m-ert2k3} `--root arch`
  prints list (15) over the whole tree and exits 0.
* {#s-13qcjo <m-5err3p} **The parent is a root.** An inclusion is a root reference:
  the line it names is a root of the statement holding it, its parent,
  and that statement is one of the parent's conclusions, so the parent is
  satisfied and covered as Roots and conclusions gives.
* {#s-cid631 <m-k55xs4} A
  line is derived from a motive when its root list names the motive; the
  derivation is written once, on the derived line, and Concord inverts
  it, so `--root <id>` on a motive and list (14) give every line derived
  from it. {#s-kgnjaq <arch,m-k55xs4} A motive that records an architect's ruling
  or reason rather than the CEO's words carries `arch` in its root list, so
  list (15) names it for the CEO to ratify or overrule.
* {#s-je03s2 <arch} A root list may sit on a line of any type but `p`, and its
  references may name `s` and `m` lines only; a root list on a pointer,
  and a reference naming a `p`, `d`, `i` or `g` line, make the root list
  malformed, reported in (13).
* {#s-mig027 <arch} Current motive root references use the bare stable `m-` id without a content hash; hashes on legacy motive references are removed by the deterministic `concord migrate strip-motive-hashes` migration.
* {#s-mig035 <arch} During the legacy motive-hash transition, `faRefParsed` recognizes `m-id@hash` as motive id `m-id`, returns `sStamp: null`, and retains the original `sRef` text so diagnostics and remapping can identify and remove the legacy suffix.
  

## Dependencies

* {#p-jf5kwz >modules/module-df1928771e9f36ba/specs/concord-core/artifact-model.md#statement-roots,modules/module-df1928771e9f36ba/specs/concord-core/artifact-model.md#derived-statements} `artifact-model.md` defines root references, derivation, and statement inclusion.
* {#p-sc7zms >modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#line-types} `artifact-markers.md` defines the marker types that may participate in root relationships.
