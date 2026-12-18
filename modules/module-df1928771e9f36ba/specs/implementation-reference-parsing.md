# Implementation reference parsing

Statement ids: complete

## Purpose

Extract scoped implementation, test, and interactive-check references from implementation files and their sidecars.

## API

* {#s-29je0v <arch} `fvaCodeReferenceForFile(aFile)` returns directive-reference records from language comments or sidecar directives, applies indentation-group scope, maps sidecar virtual regions through `vnLineMap`, and orders records by relation kind and source line.
* {#s-2bvqmm <arch} Each returned record preserves `{sPath, nLine, sKind, sTarget, sStamp, nScopeLine, nIndent, nSourceStartLine, nSourceEndLine, nRegionStart, nRegionEnd, bFileWide}` and any resolution fields supplied by the indexed source record; ordinary files also retain their non-code reference records.
* {#s-er2ah2 <arch} `aFile` supplies `{sPath,sText,bSide,vnLineMap}` and any overlay fields needed to map a virtual sidecar view back to its target file.

## Dependencies

* `specs/language-readers.md` defines recognized language comments.
* `specs/artifact-markers.md` defines implementation, test, and check directive forms.
* `specs/implementation-directive-syntax.md` defines implementation, tested-by, and checks directive forms.
* `specs/implementation-region-index.md` defines group scope and sidecar line mapping.
