# Query check target hashes

Statement ids: complete

## Purpose

Collect the current implementation-content hashes for an interactive check's valid code targets.

## API

* {#s-4quwlu <arch} `fasHashForTargets(aMarker, hasher)` returns an object keyed by each unique `sPathCode || sPath` among `hasher.aModel.vaCodeRef` entries with `sKind === "checks"`, `sReason === null`, and `sId === aMarker.sId`; each value is `hasher.fsHashForCheckTarget(path, aMarker.sId)`.

## Dependencies

* `specs/human-check-analysis.md` defines valid check references and content hashing.
* `specs/human-checks.md` defines the target hashes stored with check verdicts.
