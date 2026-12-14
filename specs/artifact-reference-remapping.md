# Artifact reference remapping

Statement ids: complete

## Purpose

Rewrite explicitly migratable artifact references to their resolved stable identities.

## API

* {#s-5nwcid <arch} `fvsLineAssignCode(reader, aModel, maLegacyTarget)` returns rewritten source lines and writes code-reference identity changes through the reader.
* {#s-u2f7n7 <m-sjwtwk} `concord remap` rewrites a uniquely retyped `@implements` or `@checks` reference in a read sidecar to the target's current identity, using the target type's canonical reference form, and reports the sidecar path and line.
* {#s-t6k1p9 <arch} `concord remap --assign` rewrites each retyped implementation or hand-check reference in code to the uniquely current marker id, using the target type's canonical reference form.

## Dependencies

* `specs/relationship-index.md` defines the indexed model and resolved reference records.
* `specs/artifact-markers.md` defines the reference forms that remapping may rewrite.
* `specs/project-source-reading.md` defines the reader write boundary.
