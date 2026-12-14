# Project relationship context

Statement ids: complete

## Purpose

* {#s-8d6t2c <arch} Construct the configured source and relationship context used by project-level Concord commands.

## API

* {#s-vqw2ei <m-x6ducn} `faContextModel(sDirRoot, {bUseParseCache=true}={})` returns `{sProblem, reader, aModel}` and is the root-level entry point for building a configured reader and relationship model; when `bUseParseCache` is false, it does not read or write the persistent parse cache.
* {#s-936y5v <arch,m-b4h874} `faContextModel` composes the project source reader and language registry with the test-source parser and artifact parser to obtain parsed source records, then supplies those records and injected relationship providers to `faModel`.
* {#s-6q1v8x <arch} The project relationship context exposes `faContextModel` as its only operation and delegates relationship aggregation to `faModel`.
* {#s-7m4q2p <arch} `faContextModel` supplies `fvaMisplacedForFile` through a deferred callback that closes over the configured language registry's `faLanguageForPath` function.

## Dependencies

* `specs/project-source-reading.md` defines configured source discovery and reads.
* `specs/language-registry.md` defines configured language selection and comment-aware source handling.
* `specs/test-source-parser.md` defines language-aware test parsing and source-group relations.
* `specs/artifact-parsing.md` defines parsed artifact records.
* `specs/relationship-index.md` defines the relationship model consumed by this context factory.
