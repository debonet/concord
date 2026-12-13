"use strict";

const assert = require( "assert" );
const { fvaLinkAny } = require( "../scripts/spec-map-index.js" );

// @spec specs/spec-map.md
// @proves s-3klfsj
// @proves s-yltboo
/* {#ut-yuk8dc} */ test( "combines link and guard references in source order", () => {
  const aLink = { nLine: 8, sId: "s-link", sKind: "link" };
  const aGuard = {
    nLine: 3, sId: "s-guard", sKind: "guard", bStale: true
  };
  const aLaterGuard = { nLine: 12, sId: "s-later", sKind: "guard" };
  const aTest = {
    vaLink: [ aLink ],
    vaGuard: [ aLaterGuard, aGuard ]
  };

  assert.deepStrictEqual(
    fvaLinkAny( aTest ), [ aGuard, aLink, aLaterGuard ]
  );
  assert.deepStrictEqual( aTest.vaLink, [ aLink ] );
  assert.deepStrictEqual( aTest.vaGuard, [ aLaterGuard, aGuard ] );
});
