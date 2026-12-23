# Specification integrity analysis

Statement ids: complete

## Purpose

Verify the immutable-text baseline for specification statements.

## API

* {#s-p6ho61 <arch} `faSpecificationIntegrity(sProjectRoot, aModel, aOptions)` returns the integrity-ledger result for the indexed specification markers.
* {#s-8cqm52 <arch} Integrity records bind a stable statement ID to its immutable statement text; a mismatch is reported as a changed statement, and a newly authored ID receives its initial record when remapping is run.

## Dependencies

* `specs/artifact-model.md` defines specification statement identity and immutability.
* `specs/specification-immutability.md` defines the immutable-text baseline rules.
* `specs/project-source-reading.md` defines the project-root boundary used by the operation.
* `specs/specification-integrity-writer.md` defines durable ledger writes.

