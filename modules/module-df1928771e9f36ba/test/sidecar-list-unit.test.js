"use strict";

const { aListSideBad } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/artifact-markers.md
// @proves s-8qhv2d
/* {#ut-0606w0} */ test( "registers the unread-sidecar list and points to its sidecar", () => {
  const aSide = { sPath: "src/missing.json.concord", sState: "absent" };

  expect( aListSideBad.nList ).toBe( 38 );
  expect( aListSideBad.sKey ).toBe( "vaSideBad" );
  expect( aListSideBad.faPlace( aSide )).toEqual({
    sPath: "src/missing.json.concord", nLine: 1
  });
});
