# Query observation

Statement ids: complete

## Purpose

Render one observation record and its current Concord relationships for a query.

## API

* {#s-g0kwig <arch} `fzSidObservation(reader, sId, fWrite, fWriteErr)` returns an exit number; it builds the model from `faInputForReader` and `faModel`, computes root satisfaction through `faRoots` and `fasIdProved`, and obtains observation records from `faObservationsForModel` and the kit from `faKitForModel`; on success it writes the formatted observation to `fWrite` and returns `0`, and on an unknown, ambiguous, or invalid observation id it writes the diagnostic to `fWriteErr` and returns `1`.

## Dependencies

* `specs/observations/observations.md` defines observation identity and references.
* `specs/relationship-index.md` defines the model built from the supplied reader.
* `specs/specification-roots.md` defines satisfaction of the observation's cited roots.
* `specs/project-source-reading.md` supplies `faInputForReader`; `specs/observation-analysis.md` supplies `faKitForModel`.
