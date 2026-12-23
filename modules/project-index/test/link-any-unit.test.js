"use strict";

const assert = require( "assert" );
const { fvaLinkAny } = require( "../scripts/test-reference-aggregation.js" );

// @spec modules/concord-core/specs/relationship-index.md
// @proves s-gpjrnd
/* {#ut-yuk8dc} */ test( "combines proof and guard references in source order", () => {
  const aGuard = { nLine: 1, sKind: "guard" };
  const aFirstLink = { nLine: 2, sKind: "link" };
  const aLaterGuard = { nLine: 3, sKind: "guard" };
  const aLastLink = { nLine: 4, sKind: "link" };

  const vaLinkAny = fvaLinkAny({
    vaLink: [ aFirstLink, aLastLink ],
    vaGuard: [ aGuard, aLaterGuard ]
  });

  assert.deepStrictEqual( vaLinkAny, [ aGuard, aFirstLink, aLaterGuard, aLastLink ]);
  assert.strictEqual( vaLinkAny[ 0 ], aGuard );
});
