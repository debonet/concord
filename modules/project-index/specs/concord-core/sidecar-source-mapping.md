# Sidecar Source Mapping

Statement ids: complete

{#s-tmfilh <m-grzw3i} A body group inserted by a sidecar owns the original target source lines after its insertion point, up to the next group at the same or lesser indentation or the end of the target. Mapping a region back to the artifact uses each source line's original line identity, not its shifted virtual line number; virtual directive lines are excluded. A group with no original source lines owns an empty region and never maps to an unrelated line such as line 1.

## Dependencies

* `specs/sidecar-target-classification.md` determines which sidecar targets can be read.
* `specs/artifact-markers.md` defines source-region ownership rules for sidecar directives.
