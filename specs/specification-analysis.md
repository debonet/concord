# Specification analysis

Statement ids: complete

## Purpose

Produce completeness and placeholder findings for specification artifacts.

## API

* {#s-8q4m2v <arch} `faIncomplete(sPath, nLine, sWhat)` returns a diagnostic record `{sPath, nLine, sLine}`, where `sLine` is the formatted display line.
* {#s-9k2m6d <arch} `fvaIncompleteForSpec(aModel, aSpec)` returns completeness findings for one specification, and `fvaUnprovingForSpec(aModel, aSpec)` returns its statements that have no proving test.
* {#s-5x1m8q <arch} `fvaIncompleteForTypes(aTypes, sPathSpec)` returns incomplete findings for the selected finding types, filtered to `sPathSpec`.
* {#s-9f3c6a <arch} `fvaPlaceholderForMarker(vaMarker)` returns the array of original marker records filtered to `bPlaceholder` and not `bMalformed`.
* {#s-3d9e99 <arch} `fbCompleteSpec(aModel, sPathSpec)` returns whether `aModel.vaSpecParsed` contains a specification at `sPathSpec` whose `bComplete` field is true.

## Dependencies

* `specs/artifact-model.md` defines specification markers and statement proof relationships.
* `specs/relationship-analysis.md` defines the analysis composition that consumes these findings.
