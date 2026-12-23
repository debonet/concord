# Project reference resolution

Statement ids: complete

## Motive supersession

{#s-akak2m <arch,m-q5zmcy,m-cujp57} A motive's `superseded-by` reference resolves only when it names exactly one active motive, and the resulting supersession relationships contain no cycle.

## Pointer resolution

{#s-199eq4 <m-k55xs4,m-tpuy30} A syntactically valid pointer target resolves against the adopting project's specification set or configured project collection; an unresolved target remains distinguishable from a malformed target.

## Specification identity resolution

{#s-duj9ya <m-4c6636} A syntactically valid bare specification id resolves only when exactly one active specification statement has that id.

{#s-1evwsl <m-4c6636} After the compatibility period ending 2027-03-11, a hash suffix on a specification reference is not used to select or invalidate the target; lookup is by the stable statement id alone.

## Proof and guard relationships

{#s-tfl0l5 <arch} A test guard does not contribute a proof relationship to the project relationship index; only resolving `@proves` relationships count as proof links.

## Artifact content identity

{#s-tud3vh <m-sjwtwk} The project index uses the target artifact's raw-byte content hash for a sidecar-backed artifact, so changing only the sidecar does not change the target artifact's content identity.

* {#s-5w8r1c <arch} `favaMarkerForLabel(vaMarker)` returns a `Map` used to resolve labeled references to their marker records.
* {#s-3m6k9d <arch} `faTargetForLabel(aRef, aMarker, aCtx)`, `faTargetForRefId(aRef, aCtx)`, and `faTargetForRef(aRef, aMarker, aCtx)` return validated targets as `{aTarget, sIdRetyped, sReason}`.

* {#s-v3q9bp <arch} A parsed guard reference is represented as a guard relationship, distinct from a proof relationship.
* {#s-fd3g3x <m-4c6636} A specification relationship resolves against the unique active statement id, and changing statement text requires a replacement statement with a new id.

## API


* {#s-y8lzbs <m-4c6636} A replacement statement does not satisfy a relationship to the deleted statement id; diagnostics identifies that relationship as dangling until it is retargeted or removed.

## Dependencies

* Core consumes parsed artifact records and relationship classifications from Artifact Model.

## Error Handling

