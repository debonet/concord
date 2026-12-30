# Implementation identity remapping

Statement ids: complete

## Purpose

Preflight and materialize persistent identities for implementation regions.

## API

* {#s-3a2w97 <arch} `fvsPreflightImplementationIdentity(aModel, bMigrate)` returns no value when identity markers are valid and throws an error when they are malformed, duplicated, or misplaced, subject to the explicit migration mode.
* {#s-03zimm <arch} `fvsLineImplementationIdentity(reader, aModel, bMigrate=false)` returns the rewritten source lines and writes persistent implementation-group identity markers and their configuration version through the reader.
* {#s-q69lmx <arch} `fsImplementationIdentityComment(sLine, sId, bSide)` emits a sidecar marker for sidecar directives, and for inline directives emits the identity using the directive's recognized comment syntax; if an inline directive has no supported syntax, it throws before the reader writes any file.
* {#s-ldd87r <arch} `fsNewImplementationIdentity` tries at most 32 cryptographic nonce values that produce unused IDs; when all collide, remapping reports identity allocation failure and writes no source, sidecar, or configuration file.
* {#s-6l6aqw <arch} In migration mode, `fvsLineImplementationIdentity` validates that the root `concord.json` is readable and is a JSON object before writing any implementation markers; missing or invalid configuration aborts the migration without changing any project file.
* {#s-hjbk70 <arch} `fvsLineImplementationIdentity` assigns persistent `#im-` markers only to code implementation groups. An `@implements` relationship in a test file is a test-implementation reference whose identity is carried by the stable test-unit marker, so it does not require or receive a separate `#im-` marker.

## Dependencies

* `specs/implementation-region-index.md` defines implementation region ownership and persistent identity validation.
* `specs/project-source-reading.md` defines the reader writes used to materialize markers.
* `specs/artifact-id-minting.md` defines unique identity allocation.
