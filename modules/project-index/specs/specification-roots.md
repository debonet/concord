# Specification roots

Statement ids: complete


{#s-5i1owy <m-2bla2f} A root is never reported as an
  unproved statement, covered or not; its unsatisfied conclusions are.
* {#s-m9rz74 <arch} `faRootRefs(aModel)` returns the model's root-reference and statement-inclusion relationships as `{vaList, vaInclusion}`.
* {#s-19gelg <arch} `faRoots(aModel, asIdProved)` returns `{fbSatisfied, alistForMarker, vaInclusion, asMarkerRoot, vaRootBad, vaRoot, vaArch, vaRederive}`.
* {#s-mr4w8q <arch} `fasIdProved(aModel)` returns a `Set` of specification IDs attached to the statements of `aModel.vaCallTest`.
* {#s-8kf2td <arch} When one spec contains duplicate root labels, `faRoots` reports each duplicated placeholder as malformed and resolves no reference to that label.
* {#s-9ydh4c <arch} `fvaRootBad(aRootRefs, vaMarker)` returns malformed root-list and inclusion records with their source path, line, written text, reason, and id-absence flag, including duplicate root labels, sorted by path and line.
* {#s-w3g8d1 <arch} `fvaRefEntry(vaListValid)` returns one `{sPath, aMarker, aRef}` record for each reference in the valid root lists, preserving list and reference order and taking `sPath` from its owning marker.
* {#s-95p3cr <arch} `favaConclusionForRefs(vaRefEntry, vaInclusion)` returns a `Map` from each marker to its unique concluding markers, and `fasMarkerRoot(aRootRefs)` returns the `Set` of marker roots in those root references.
* {#s-4gd2xy <arch} `faRootForMarker(marker, conclusionMap, fbSatisfied)` returns `{sPath, aMarker, vaConclusion, cSatisfied, bCovered}`, where each `vaConclusion` entry is `{aMarker, bSatisfied}`.
* {#s-q2g7k8 <arch} `fabSatisfiedForMarker(conclusionMap, provedIds, ownSatisfiedSet)` returns `fbSatisfied(marker) => boolean`; for an `s` marker, satisfaction requires its id to be proved or the marker to be in `ownSatisfiedSet`, and otherwise requires every concluding marker to be satisfied recursively.
* {#s-8f2n5x <arch} `fsReasonForForm(vsEntry)` returns the invalid-form reason string or `null` when the entry is valid.
* {#s-1c7v4m <arch} `faListForMarker(aMarker, aCtx)` returns `{aMarker, bArch, nArch, vaRef, sReason, sReasonBase, bIdAbsent}` for the marker's root list.
* {#s-6p3k8a <arch} `faInclusionResolved(aIncl, aMarker, aCtx, asTargetList)` and `fvaInclusionForMarker(aMarker, aCtx, aList)` resolve statement inclusion references.
* {#s-2r9d5w <arch} `faRootRefsCycleMarked(vaList, vaInclusion)` returns `{vaList, vaInclusion}` with cyclic root and inclusion relationships classified; `faRootRefs(aModel)` applies that classification to its returned relationships.
{#s-6or7az <arch} **Malformed root lists.** A root list is malformed when it
  does not follow the forms above, `arch` written twice included;
  when it names the same statement twice; when a reference names an id
  marked at no place or at more than one, or a label that no placeholder
  in its spec carries; when it names its own statement; or when following
  root references from its statement leads back to that statement through
  any number of statements in any specs, in which case every root list on
  that cycle is malformed. 

* {#s-je03s2 <arch} A root list may sit on a line of any type but `p`, and its
  references may name `s` and `m` lines only; a root list on a pointer,
  and a reference naming a `p`, `d`, `i` or `g` line, make the root list
  malformed, reported in (13).
* {#s-566mqi <arch} A specification inclusion carries no content-hash stamp and is never named in the stale-root-reference finding (16).
* {#s-bbaxpr <arch} **Malformed inclusions.** An inclusion is malformed when it is
  not in the form above; when it names a line of a type other than `s`
  and `m`, an id no marker holds or one held at more than one place, or a
  label no placeholder of its type in its spec carries; when it names its
  own statement or a line its statement's root list also names; or when
  it lies on a cycle of root references (Malformed root lists).
  * {#s-dbf45f <m-x6ducn} **Inclusions refuse as root references do.** An entry of
  (13) for an inclusion (`specs/artifact-model.md`, Derived statements) naming
  an id no marker holds refuses a commit as the same entry for a root
  list's reference does.
* {#s-irfhbh <m-b2shvm} A stamped root reference whose recorded statement hash differs from the current text hash refuses the commit.
* {#s-8haq5h <m-ert2k3} **Roots are optional.** A statement with no root
  list, a placeholder included, is never reported for lacking one, in any
  list or any run, in a complete spec as in any other.
{#s-cp0cte <m-3l97ra} The word `arch` in a root list names no statement and
  makes nothing a root; a statement whose root list is `arch` alone is a
  conclusion with no recorded root, and is reported as unproved until a
  test proves it.
* {#s-gq9hu3 <arch} A label carried by two
  placeholders in one spec is malformed at both, and no label reference
  resolves to either. 
* {#s-lkfk0g <arch} No reference in a malformed root list
  resolves, and a malformed root list does not make its marker malformed.
* {#s-bba6qk <arch} **Re-derive.** A stamped reference is stale when its stamp
  differs from its root's current hash: the root's text has changed since
  the conclusion was derived from it, and the conclusion must be derived
  again and its stamp replaced with the hash `--hash` prints for the root.
* {#s-cmhq75 <m-v3tpo3} A resolving root reference without a content-hash stamp is valid, is not malformed, and does not produce a separate diagnostic finding.
* {#s-13qcjo <m-5err3p} **The parent is a root.** An inclusion is a root reference:
  the line it names is a root of the statement holding it, its parent,
  and that statement is one of the parent's conclusions, so the parent is
  satisfied and covered as Roots and conclusions gives.
* {#s-2vyccd <arch,m-5err3p} **A root is implemented through its conclusions.** (31)
  names no root, as (7) names none; each of a root's conclusions is named
  in (31) as any statement is.
{#s-kgnjaq <arch,m-k55xs4} A motive that records an architect's ruling
  or reason rather than the CEO's words carries `arch` in its root list, so
  list (15) names it for the CEO to ratify or overrule.
{#s-jvsu3w <m-k55xs4} **Motives.** An `m` line is a motive: a ruling or goal
  of the CEO's quoted verbatim, a reason, or a claim that something is
  absent, carried out by the lines derived from it. 

{#s-6p2zp4 <m-2bla2f} A statement is
  satisfied when a test proves it, or when it is a root and every one of
  its conclusions is satisfied; a root is covered when every one of its
  conclusions is satisfied. 

* {#s-dl2tj8 <m-k55xs4} A specification line is derived from each motive named by its root list.

{#s-6bdfc8 <m-x6ducn} An `s` target is satisfied as Roots and conclusions
  gives (`specs/artifact-model.md`), so by a test that proves it.
  