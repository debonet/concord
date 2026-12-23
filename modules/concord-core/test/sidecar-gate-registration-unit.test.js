"use strict";

const { vtListRefusing } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-r95w4f
/* {#ut-6n1kwq} */ test( "registers unread sidecar findings as unconditional gate refusals", () => {
  const tSidecar = vtListRefusing.find(([ aList ]) => aList.nList === 38 );

  expect( tSidecar ).toBeDefined();
  expect( tSidecar[ 0 ].sKey ).toBe( "vaSideBad" );
  expect( tSidecar[ 1 ]({ sPath: "src/missing.json.concord", sProblem: "absent" }))
    .toBe( true );
});
