# Guidance reference analysis

Statement ids: complete

## Purpose

Parse and resolve guidance citations carried by agent instruction files and scripts.

## API

* 

* {#s-8m4p2v <arch} `faFollowsAt(aFile, vnLineStart, nComment, bBlock)` returns `{sPath, nLine, sText, bWell, sId, sHash}` for a guidance reference at the comment location, or `null` when that location has no reference.
* {#s-1q7c5m <arch} `fvaFollowsForFile(aFile)` and `fvaFollowsForScript(aScript)` return arrays of parsed guidance-reference records in source order.
* {#s-5v2n8d <arch} `faFollowsResolved(aModel, aFollows)` extends each parsed record with `{sReason, aLine, sPathNamed, bStale, bIdAbsent}`.
* {#s-4q7j6n <arch} `faFollowsAt` returns a record for a directive comment whose text begins `@follows`, including malformed forms, independently of the comment's source-line position.

## Dependencies

* `specs/artifact-markers.md` defines guidance markers and references.
* `specs/relationship-index.md` defines the indexed guidance and statement records used to resolve citations.
