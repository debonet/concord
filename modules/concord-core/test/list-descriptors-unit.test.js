"use strict";

const {
  aListMarkerBad
} = require( "../../../test/diagnostic-test-api.js" );

// @proves s-v8cf2q
/* {#ut-x51ndk} */ test( "routes malformed marker findings through diagnostic list 6", () => {
  expect( aListMarkerBad.nList ).toBe( 6 );
  expect( aListMarkerBad.sKey ).toBe( "vaMarkerBad" );
  expect( aListMarkerBad.fsLine({
    sPath: "specs/a.md", nLine: 7, sText: "* {#p-empty}", sReason: "no target"
  })).toBe( "specs/a.md:7  * {#p-empty}  (no target)" );
});
