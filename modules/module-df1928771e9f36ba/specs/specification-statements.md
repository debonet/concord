# Specification statements

Statement ids: complete

## Purpose

Index parsed specification marker records for relationship lookups.

## API

* {#s-eabbb6 <arch} `faIndexForMarkers(vaMarker)` builds a lookup index over marker records already parsed from specification sources.
* {#s-15d6ae <arch} `favaMarkerForBody(vaMarker)` returns the marker records associated with the requested marker body.
* {#s-74bf31 <arch} `fvaLineOfType(aModel, sType)` returns the well-formed markers in the model whose marker type is `sType`.
* {#s-xw29cs <arch} Statement marker extraction, block boundaries, and statement-text parsing are supplied by `faParseSpec`; this module indexes parsed markers and does not read or parse source text or resolve roots and artifact references.

## Dependencies

* {#p-9deolu >modules/module-df1928771e9f36ba/specs/concord-core/artifact-model.md#statement-ids,modules/module-df1928771e9f36ba/specs/concord-core/artifact-model.md#statement-roots,modules/module-df1928771e9f36ba/specs/concord-core/artifact-model.md#derived-statements} `artifact-model.md` defines statement identity, text, roots, inclusions, and completeness.
* {#p-k9hcb1 >modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#line-types} `artifact-markers.md` defines the remaining marked line types carried in the indexed records.
