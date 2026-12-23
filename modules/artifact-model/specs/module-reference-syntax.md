# Artifact marker and reference syntax

Statement ids: complete

## Motive metadata

{#s-q0n9ut <m-q5zmcy,m-cujp57} A motive marker may carry the metadata attribute `superseded-by=m-xxxxxx`; the attribute is separate from the motive's verbatim text and does not change that text's integrity hash.

## Pointer target syntax

{#s-19r4k9 <m-k55xs4,m-tpuy30} A pointer marker carries one or more targets after `>` in its marker; targets are comma-separated without spaces and may name a specification id, a specification path with an optional heading, or a parent-relative project-collection path.

{#s-sirhj3 <arch,m-tpuy30} A parent-relative collection target contains exactly one wildcard path segment, that segment is the only wildcard, and the final two path segments are `*` followed by `spec` or `specs`.

{#s-gtd07x <arch} A target is syntactically one of a line id, a specification path optionally followed by a heading slug, or a parent-relative project-collection path.

## Specification references

{#s-b8jy55 <m-4c6636} The canonical syntax for a specification-statement reference is the bare `s-` id; a content-hash suffix is not part of that reference syntax after the compatibility period ending 2027-03-11.

## Guard semantics

{#s-wgsgz9 <m-sjwtwk} The content hash for an artifact read through a sidecar is computed from the artifact's raw bytes without language normalization; changing sidecar bytes alone does not change that artifact content hash.
