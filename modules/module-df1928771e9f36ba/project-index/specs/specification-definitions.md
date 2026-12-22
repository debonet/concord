# Specification Definitions

Statement ids: complete

* {#s-43a71b <arch} `fvaDefinitionForModel(aModel)` returns one record per `d` marker; each record contains `{aMarker, sTerm, sReason, bForm, vaUse, bValid}`.

## Dependencies

* `specs/artifact-model.md` defines definition markers and their use requirements.
* `specs/artifact-markers.md` defines the `d` line type.
