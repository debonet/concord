# Artifact Model Helpers

Statement ids: complete

* {#s-qjfad5 <arch} `fsPlace({sPath, nLine})` returns the source location in `path:line` display form.
* {#s-q4y365 <arch} `fbCallCoveredBy(aCall, aStatement)` returns whether `aCall.vaStmt` contains `aStatement`.

## Dependencies

* `specs/relationship-index.md` defines the model records whose source locations these helpers format.
