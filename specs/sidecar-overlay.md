# Sidecar overlay

Statement ids: complete

## Purpose

Translate edits to a virtual sidecar view into a unified diff against its source artifact.

## API

* {#s-j0al1g <arch} `fsDiffForOverlay(sTextTarget, sPath, sTextVirtual, vnLineMap)` returns the unified-diff text that applies the virtual-view edits to the named target file.
* {#s-0w0xbo <arch} `TreeReader.fsDiffForOverlay(sTextTarget,sPath,sTextVirtual,vnLineMap)` delegates to the sidecar-overlay provider and returns the unified diff for writing an edited virtual view to its target artifact.

## Dependencies

* `specs/artifact-markers.md` defines the sidecar virtual-view and source-line mapping rules.
* `specs/sidecar-source-mapping.md` defines the virtual-to-original line map passed to the overlay writer.
* `specs/project-source-reading.md` defines how source readers write sidecar changes.
