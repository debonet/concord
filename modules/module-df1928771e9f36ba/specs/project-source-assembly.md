# Project source assembly

Statement ids: complete

## Purpose

Read discovered project artifacts and assemble the source records consumed by Concord's indexed model.

## API

* {#s-3a72d9 <arch} `faInputForReader(reader, vaSpec)` returns `{sDirRoot:reader.sDirRoot, vaSpec, vaTest:reader.fvaTest(), ...reader.faFilesRead(), vaRecord:reader.fvaRecord(), fbExists, aFiles:reader, aObsInput:reader.faObservationInput(), aParseCache:reader.aParseCache}`; `fbExists(sPath)` delegates to `reader.fbExists(sPath)`.
* {#s-bw1k3y <arch} `faModelForReader(reader, bTest)` reads the configured project artifacts, builds the model input, and returns the model from `faModel`.

## Observable Behaviour

* {#s-6f3t1q <m-r7qm94} `faModelForReader` includes only artifacts from the reader's current configured inventory; a path absent from that inventory contributes no artifact records to the returned model.

## Dependencies

* `specs/project-path-walking.md` provides candidate project paths.
* `specs/project-source-reading.md` defines the source reader consumed by assembly.
* `specs/sidecar-source-mapping.md` supplies original target line locations for virtual sidecar source.
* `specs/relationship-index.md` defines the indexed model returned after source assembly and parsing.
