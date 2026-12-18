"use strict";

const { vtListRefusing } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-qsqazd
/* {#ut-p88swv} */ test( "registers test identity findings as unconditional gate refusals", () => {
  const tIdentity = vtListRefusing.find(([ aList ]) => aList.nList === 40 );

  expect( tIdentity ).toBeDefined();
  expect( tIdentity[ 0 ].sKey ).toBe( "vaTestIdentityBad" );
  expect( tIdentity[ 1 ]({ sProblem: "malformed test identity marker" }))
    .toBe( true );
});
