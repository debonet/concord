# Obsolete specification analysis

Statement ids: complete

## Purpose

Identify specification statements made obsolete by valid motive supersession.

## API

* {#s-5p1t8x <arch} `fvaObsoleteSpecForModel(aModel)` returns records `{sPath, nLine, sId, vaSupersededMotive}` for specification statements made obsolete by valid motive supersession; obsolete-statement analysis is part of this provider.

## Observable Behaviour

* {#s-uet4sd <m-skitwz} **Requirements derived from superseded motives.** A marked
  specification statement is obsolete when its derivation ancestry reaches a
  motive with a valid `superseded-by` relationship. Ancestry follows statement
  roots and statement inclusions transitively. Concord reports each obsolete
  statement in (44), naming the statement and the superseded motive that makes
  it obsolete; every (44) entry refuses `concord validate`. Remove obsolete
  statements instead of editing them in place. Specification statements are
  immutable: a changed requirement gets a new statement id. If a requirement remains under
  the replacement motive, add a new statement with a new id and derive it from
  current roots. Superseded motives remain intact.
  {#s-2xqt09 <m-skitwz} When an obsolete statement is removed, each test or code
  reference that still names its id is unresolved and refuses validation under
  the existing link rules. Retarget a still-valid implementation or test to a
  new replacement statement, or remove the obsolete implementation or test.

## Dependencies

* {#p-0bs3n9 >modules/module-df1928771e9f36ba/specs/motive-supersession-analysis.md} Valid motive supersession relationships.
* {#p-6r0v5m >modules/module-df1928771e9f36ba/specs/specification-roots.md} Root and inclusion ancestry for each specification statement.
