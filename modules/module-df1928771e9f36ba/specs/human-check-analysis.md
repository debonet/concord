# Human check analysis

Statement ids: complete

## Purpose

Derive interactive-check status and findings from checks, recorded verdicts, and implementation references.

## API

* {#s-nikri4 <arch} `faCheckForText(sText)` parses an interactive-check line, and `faCheckForMarker(aMarker, vaRecord, hasher)` associates a parsed check marker with its record and content hashes.
* {#s-l6e4lf <arch} `fsStatusForRecord(aRecord, aMarker, hasher)` derives a check's status from the supplied record, current marker, and implementation-content hashes.
* {#s-06uxdq <arch} `faProblemForCheck(aCheck)` and `fvaProblemForChecks(vaCheck)` return the open problems for one check and a collection of checks.
* {#s-va4f7i <arch} `fvaNoCodeForChecks(vaCheck, vaChecks)` returns the checks that lack a corresponding code reference; check-record mutation and writing belong to separate operations.
* {#s-hgd9uo <arch} `fbRecordCurrent(aRecord, aMarker, hasher)` is true exactly when the record hash equals the marker hash, the record target paths equal the current unique valid `@checks` target paths, and every target hash equals `hasher.fsHashForCheckTarget(path, marker.sId)`.
* {#s-tzh195 <arch} These analysis helpers read supplied model and record data; they do not append verdicts, rewrite check text, or write project files.

## Dependencies

* {#p-yufwqw >specs/human-checks.md#interactive-checks} `human-checks.md` defines check relationships, verdict records, status, and findings.
* {#p-whaq82 >modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#code-references} `artifact-markers.md` defines implementation references to checks.
