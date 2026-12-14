# Implementation directive syntax

Statement ids: complete

## Purpose

Provide the comment-line forms used to recognize implementation, test-link, and check directives in implementation source.

## API

* {#s-wu4wc8 <arch} `aFormImplements` uses the corresponding `@implements` text, line, and loose patterns; its line pattern accepts an optional legacy content hash and its `bGuard` field is `false`.
* {#s-c7n91p <arch} The module exports `aFormImplements`, `aFormTestedBy`, and `aFormChecks`; each provides `reText`, `reLine`, and `reLoose` patterns for its directive and sets `bGuard:false`, using the target syntax defined by `artifact-markers`.
* {#s-0nbv3q <arch} `aFormTestedBy` provides the text, line, and loose patterns for `@tested-by`, with accepted targets defined by `artifact-markers` and `bGuard:false`.
* {#s-a5z7k9 <arch} `aFormChecks` provides the text, line, and loose patterns for `@checks`, with accepted targets defined by `artifact-markers` and `bGuard:false`.

## Dependencies

* `specs/artifact-markers.md` defines implementation, test, and check directive relationships and accepted targets.
* `specs/implementation-region-index.md` defines source-region ownership for directive groups.
