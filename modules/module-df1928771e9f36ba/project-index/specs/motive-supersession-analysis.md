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
  {#s-bzlx4r <arch,m-q5zmcy,m-cujp57} The `superseded-by` value must resolve to exactly one
  motive in the project's indexed intent or specification files. A missing,
  ambiguous, malformed or non-motive reference is an error reported by
  `concord validate`. Only a motive may carry this attribute; it may carry
  at most one, and it may not name itself.
  {#s-m46ilp <arch,m-q5zmcy,m-cujp57} A valid chain such as `m-aaaaaa → m-bbbbbb → m-cccccc` records
  direct edges only; the current motive is the chain's terminal motive. Every
  older motive remains indexed, queryable and visible with its verbatim text
  and direct relationship. The checker does not infer or edit supersession
  from wording or file order.
  