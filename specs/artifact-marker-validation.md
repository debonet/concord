# Artifact marker validation

Statement ids: complete

## Purpose

Report malformed, duplicate, or invalid artifact markers.

## API

* {#s-3ef917 <arch} `fvaMarkerBad(aModel)` returns marker validation records `{sPath, nLine, sText, sReason, sId?}` for malformed markers, invalid marker attributes, invalid `d` or `i` targets, and duplicate marker bodies.

## Dependencies

* `specs/artifact-markers.md` defines marker forms and line-type constraints.
* `specs/artifact-model.md` defines project-wide marker identity rules.
