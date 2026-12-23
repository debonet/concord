"use strict";

const { aListNoCode } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-ocpfpw
/* {#ut-yiipa2} */ test( "interactive no-code report list uses its assigned section and marker", () => {
  const aMarker = {
    sPath: "specs/interactive.md", nLine: 14, sId: "i-check1"
  };
  const aCheck = { aMarker };

  expect( aListNoCode.nList ).toBe( 28 );
  expect( aListNoCode.sKey ).toBe( "vaNoCode" );
  expect( aListNoCode.fsLine( aCheck )).toBe(
    "specs/interactive.md:14  i-check1"
  );
  expect( aListNoCode.faPlace( aCheck )).toBe( aMarker );
});
