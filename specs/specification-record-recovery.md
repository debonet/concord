# Specification record recovery

Statement ids: complete

## Purpose

Restore retired statement-integrity records only for unchanged statements.

## API

* {#s-3p9q6m <arch} `fzRestoreRetiredSpecificationRecords(sProjectRoot, aModel, aLedger, vsIds)` validates a batch of retired statement ids against the indexed specification markers and the supplied integrity ledger and returns `{vaRestoredIds, vaProblems}`.
* {#s-4h6t9m <arch} The recovery result lists restored ids in request order only after a successful ledger write; otherwise `vaRestoredIds` is empty and `vaProblems` identifies each invalid id or the ledger-write failure.
* {#s-5g2n8r <arch} Each validation problem has `{sId, sReason}`; a ledger-write failure has `sId: null` and its write error in `sReason`.

## Observable Behaviour

* {#s-8h2r4k <arch} Retired-record recovery validates every requested id against exactly one active marker using the retained record's hash algorithm; a marker qualifies only when its id, exact text, normalized roots, and flags match the retained hash.
* {#s-5m7c1v <arch} The recovery function writes no ledger change if any requested id fails validation; when all qualify, it atomically writes the ledger once, changes only their statuses from `retired` to `active`, preserves all hashes, algorithm versions, and other records, and leaves the prior ledger intact if that write fails.
* {#s-9t2g6m <arch} After all ids validate, `fzRestoreRetiredSpecificationRecords` calls `fzWriteSpecificationIntegrity` once with the complete prospective ledger and returns the restored-id result only after that write succeeds.

## Dependencies

* `specs/specification-integrity.md` defines integrity records and their hash algorithm.
* `specs/specification-integrity-writer.md` writes the validated prospective ledger atomically.
* `specs/artifact-model.md` defines active specification marker identities and contents.
