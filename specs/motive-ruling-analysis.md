# Motive ruling analysis

Statement ids: complete

## Purpose

Parse and validate human and architect ruling citations attached to specification text.

## API

* {#s-7m3p9c <arch} `fvaRulingForText(sText, nEnd)` returns the ruling records `[{n, sLabel, bOpening}]` found in the source text through offset `nEnd`.
* {#s-3p9v6c <arch} `fsRulingForMarker(marker)` returns `null`, `"opening"`, `"mid-line"`, or `"root list lacks arch"` to describe the marker's ruling status.
* {#s-9c1w5p <arch} Ruling diagnostics are sorted records `{sPath, nLine, sWhat}`.

## Dependencies

* `specs/artifact-markers.md` defines motive and specification marker forms.
* `specs/relationship-analysis.md` defines composition of ruling findings into project diagnostics.
