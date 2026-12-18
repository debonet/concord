# Motive integrity

Statement ids: complete

## Purpose

Record and verify the immutable identity and exact human text of motives.

## Observable Behaviour

* {#s-motv02 <arch} `.concord/motive-hashes.json` is a committed project file with schema `{ "version": 1, "motives": { "m-xxxxxx": { "hash": "<sha256>", "status": "active|retired" } } }`.
* {#s-motv03 <arch} A motive hash is SHA-256 over the JSON encoding of the motive's stable id and exact parser-produced human text; location and supersession metadata are excluded.
* {#s-motv04 <arch} `concord remap` records newly authored motives, preserves existing active hashes, and retires a previously active record when its motive is removed.
* {#s-mig033 <arch} `concord diagnostics` and `concord validate` report a missing motive-hash ledger when at least one motive is indexed, along with malformed schema or records, duplicate motive ids, changed motive text, reuse of retired ids, and deletion of active motives.
* {#s-motv06 <arch} `concord remap` refuses an existing motive whose id or exact text no longer matches its active record; it does not replace the saved hash.
* {#s-motv07 <arch} When `.concord/motive-hashes.json` is absent, the first `concord remap` records all currently indexed motives as the initial baseline and reports that this cannot detect prior edits.
* {#s-mig024 <arch} The motive-hash migration verifies the existing specification integrity baseline before edits and updates only integrity hashes whose canonical roots changed solely because a motive-reference hash was removed.
* {#s-mig025 <arch} The motive-hash migration is atomic per file, idempotent, and does not modify a motive marker's text or identity.
* {#s-mig026 <arch} After hash stripping, motive references use bare stable `m-` ids; diagnostics and validation refuse any remaining stamped motive reference and direct the user to `concord migrate strip-motive-hashes`.

## API

* {#s-motv12 <arch} `faMotiveIntegrity(projectRoot, model)` returns the motive integrity ledger, next ledger, changed flag, and source-located problems.
* {#s-motv13 <arch} `fzWriteMotiveIntegrity(projectRoot, result)` atomically writes the canonical sorted `.concord/motive-hashes.json` ledger.

## Dependencies

* `specs/artifact-model.md` defines motive marker identity and text.
* `specs/specification-immutability.md` defines immutable motives and the hash-stripping transition.
* `specs/project-source-reading.md` defines which project files are indexed.
