# Specification remapping

Statement ids: complete

## Purpose

Prepare exact text edits for specification marker and inclusion identity rewrites.

## Observable Behaviour

* {#s-r8f6m1 <arch} `concord remap --assign` gives a labelled placeholder its fresh id and replaces each reference to that label in its specification with the assigned id in the canonical target form.
* {#s-y5q2c7 <arch} `concord remap --assign` preserves existing stamps on references whose target type permits a stamp, while removing a legacy content-hash suffix from every reference to an `s` target under the active specification-link migration.
* {#s-e9v4n3 <arch} `concord remap --assign` rewrites each retyped root reference and pointer target in a specification to the uniquely current marker id, using the target type's canonical reference form.
* {#s-mig032 <arch} `concord remap` writes references to motives as bare stable `m-` ids and never restores a content-hash suffix after the one-time motive-hash migration.

## API

* {#s-8l7d01 <arch} `fvaEditForSpec(aModel, vaMarker, aRoots, newIdMap)` returns source edit records for specification markers and root references.
* {#s-jp7h01 <arch} `faReplaceForEdit(aEdit)` returns the replacement text for one edit record.
* {#s-d4ijf8 <arch} `fvaReplaceForInclusions(vaInclusion, sPath, newIdMap)` returns source edit records for resolvable inclusion references in the named specification.
* {#s-m1i1rs <arch} `fsTextReplaced(sText, vaReplacement)` applies non-overlapping source replacements and returns the rewritten text.

## Dependencies

* `specs/specification-roots.md` defines the root and inclusion records consumed by these edits.
* `specs/specification-links.md` defines the target-specific hash form used by remapping.
* `specs/motive-integrity.md` defines motive hash snapshots. `specs/artifact-migrations.md` defines the one-time suffix-stripping migration.
* `specs/artifact-model.md` defines specification markers and their immutable identities.
