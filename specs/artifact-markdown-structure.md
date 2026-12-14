# Artifact Markdown structure

Statement ids: complete

## Purpose

Provide the Markdown line, block, fence, and heading helpers used when parsing specification artifacts.

## API

* {#s-2b8e41 <arch} The module exports the named helper object `aMarkdownStructure` with `reHeading`, `reFenceOpen`, `reFenceClose`, `reTableRow`, `reBlockBullet`, `reQuoteLead`, `reTitle`, `reH2Exempt`, `reWordChar`, `reSlugGap`, `reSlugEdge`, `fvtSpanForText`, `fbInSpan`, `fnLevelHeading`, `fsFenceAfter`, `fsKindForLine`, `fbBlockEnds`, `fbLineInSpan`, `fvsOpenAfter`, `fvsKindForLines`, `fvaBlockForKind`, `fnColForLine`, `faTextForBlock`, `fbCompleteForLines`, `fvaFenceUnclosed`, and `fsSlugForHeading`.

## Dependencies

* `specs/artifact-parsing.md` defines how the artifact parser consumes this structure provider.
