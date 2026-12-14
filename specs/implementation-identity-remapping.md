# Implementation identity remapping

Statement ids: complete

## Purpose

Preflight and materialize persistent identities for implementation regions.

## API

* {#s-3a2w97 <arch} `fvsPreflightImplementationIdentity(aModel, bMigrate)` returns no value when identity markers are valid and throws an error when they are malformed, duplicated, or misplaced, subject to the explicit migration mode.
* {#s-03zimm <arch} `fvsLineImplementationIdentity(reader, aModel, bMigrate=false)` returns the rewritten source lines and writes persistent implementation-group identity markers and their configuration version through the reader.

## Dependencies

* `specs/implementation-region-index.md` defines implementation region ownership and persistent identity validation.
* `specs/project-source-reading.md` defines the reader writes used to materialize markers.
* `specs/artifact-id-minting.md` defines unique identity allocation.
