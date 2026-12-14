# Query ID problems

Statement ids: complete

## Purpose

Format query errors for unknown, ambiguous, or wrongly typed Concord IDs.

## API

* {#s-uw3bvf <arch} `fsProblemForType(sId, sType)` returns `query: <id> is a line of type <type name>\n` using the type-name table.
* {#s-61yxwb <arch} `fsProblemForId(sId, cMarker)` returns `query: no spec marks <id>\n` when the count is zero and `query: <id> is marked at <count> places\n` otherwise.

## Dependencies

* `specs/artifact-reference-syntax.md` defines type names used in query errors.
* `specs/artifact-model.md` defines marker lookup and duplicate identity behavior.
