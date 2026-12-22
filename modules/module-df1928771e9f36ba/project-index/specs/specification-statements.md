# Specification Statements

Statement ids: complete

* {#s-eabbb6 <arch} `faIndexForMarkers(vaMarker)` builds a lookup index over marker records already parsed from specification sources.
* {#s-74bf31 <arch} `fvaLineOfType(aModel, sType)` returns the well-formed markers in the model whose marker type is `sType`.
* {#s-xw29cs <arch} Statement marker extraction, block boundaries, and statement-text parsing are supplied by `faParseSpec`; this module indexes parsed markers and does not read or parse source text or resolve roots and artifact references.

## Dependencies

