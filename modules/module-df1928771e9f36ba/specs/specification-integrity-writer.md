# Specification integrity writer

Statement ids: complete

## Purpose

Persist specification-integrity ledger results without exposing partial files.

## API

* {#s-ugwwrs <arch} `fzWriteSpecificationIntegrity(sProjectRoot, aResult)` writes that result to the project's specification-integrity ledger.
* {#s-4w7k2p <arch} `fzWriteSpecificationIntegrity` replaces the integrity file atomically: callers observe either the previous complete ledger or the new complete ledger, and a failed write leaves the previous file intact.

## Dependencies

* `specs/specification-integrity.md` defines the ledger result written by this module.
* `specs/project-source-reading.md` defines the project-root boundary used by the operation.
