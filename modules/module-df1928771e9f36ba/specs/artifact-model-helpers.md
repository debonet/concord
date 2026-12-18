# Artifact model helpers

Statement ids: complete

## Purpose

Provide small display and source-range predicates shared by Concord's relationship consumers.

## API

* {#s-qjfad5 <arch} `fsPlace({sPath, nLine})` returns the source location in `path:line` display form.
* {#s-q4y365 <arch} `fbCallCoveredBy(aCall, aStatement)` returns whether `aCall.vaStmt` contains `aStatement`.

## Dependencies

* `specs/relationship-index.md` defines the model records whose source locations these helpers format.
