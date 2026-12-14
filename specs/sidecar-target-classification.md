# Sidecar target classification

Statement ids: complete

## Purpose

Classify whether a discovered sidecar target is eligible for Concord reading.

## API

* {#s-c2bc48 <arch} `faCreateSidecarTargetClassifier({faLanguageForPath})` returns `{fsSidecarTargetState}`, whose classifier closes over the supplied language lookup.
* {#s-f50d11 <arch} `fsSidecarTargetState(sPathFile, sKind, vsTestPath, fsTextAt, fbFileRead)` returns exactly one state: `absent` when `sKind` is null; `not a regular file` when `sKind` is not `file`; `side file` when the target path ends in `.concord`; for a path in `vsTestPath`, `test file` when the selected language reader provides `fInsertTestIdentity`, otherwise `test identity sidecar`; and for every other regular target, `commentable` when `fbFileRead(sPathFile)` is true, otherwise `read`. For a test path, the selected language reader is obtained from `faLanguageForPath(sPathFile, fsTextAt(sPathFile))`.

## Observable Behaviour

* {#s-zpv3y7 <m-sjwtwk} **Eligible target.** A sidecar is read only when removing its final `.concord` suffix yields an existing regular file under a configured `read_directories`, and the target is either a non-commentable implementation artifact or a test file whose reading cannot carry its test identity marker inline. A sidecar is not read when its target is a comment-capable implementation file or test file, another sidecar, absent, or not a regular file. A test sidecar may add only test identity markers, not test directives or implementation directives.
* {#s-q8p4mt <arch} The classifier applies the state checks in the order stated by its API, so a path matching more than one later category receives the first applicable state.

## Dependencies

* `specs/artifact-markers.md` defines which sidecar targets may be read and how an ineligible target is reported.
* `specs/language-registry.md` defines language selection and the `fInsertTestIdentity` capability.
