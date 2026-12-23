# Motive Supersession Analysis

Statement ids: complete

* {#s-lq51jk <arch} `faMotiveSupersession(vaMarker, avaMarkerForId)` returns motive-supersession relationships and invalid supersession findings as `{vaSupersession, vaBad}`.

## Observable Behaviour

* {#s-06hocw <m-q5zmcy,m-cujp57} **Motive supersession.** A motive marker may carry the visible
  metadata attribute `superseded-by=m-xxxxxx`, for example
  `{#m-aaaaaa superseded-by=m-bbbbbb}`. The attribute records that the
  marked motive was replaced by the named motive; it is not part of the
  motive's text and does not change its hash. A motive without this
  attribute is not superseded.
  {#s-z7n6kd <arch,m-q5zmcy,m-cujp57} An indexed `superseded-by` relationship is valid only when its target resolves to exactly one active motive; a missing, ambiguous, malformed, or non-motive target is represented as an invalid relationship.
  {#s-m46ilp <arch,m-q5zmcy,m-cujp57} A valid chain such as `m-aaaaaa → m-bbbbbb → m-cccccc` records
  direct edges only; the current motive is the chain's terminal motive. Every
  older motive remains indexed, queryable and visible with its verbatim text
  and direct relationship. The checker does not infer or edit supersession
  from wording or file order.
  