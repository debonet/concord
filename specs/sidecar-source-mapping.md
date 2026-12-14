# Sidecar source mapping

Statement ids: complete

## Purpose

Map virtual sidecar directives and source regions back to the original target artifact.

## API

* {#s-c6h3r9 <arch} `fnTargetLineForVirtual(aOverlay, nVirtualLine)` returns the original target-line identity for a virtual source line, or `null` when the line is a sidecar directive.

## Observable Behaviour

* {#s-n6yjkn <m-sjwtwk,m-6xfc3x} The normalized virtual file has the target's original contents plus the sidecar's virtual directive lines. Concord never writes the virtual file or changes the target. Directive references and regions resolve against the target artifact; diagnostics name both the target and sidecar location when available.
* {#s-hux5ev <arch,m-6xfc3x} Every command that reads sidecar directives uses the same normalization and virtual-file representation. It retains a mapping from virtual lines to original target lines so source ranges and diagnostics refer to the target.
* {#s-tmfilh <m-grzw3i} A body group inserted by a sidecar owns the original target source lines after its insertion point, up to the next group at the same or lesser indentation or the end of the target. Mapping a region back to the artifact uses each source line's original line identity, not its shifted virtual line number; virtual directive lines are excluded. A group with no original source lines owns an empty region and never maps to an unrelated line such as line 1.

## Dependencies

* `specs/sidecar-target-classification.md` determines which sidecar targets can be read.
* `specs/artifact-markers.md` defines source-region ownership rules for sidecar directives.
