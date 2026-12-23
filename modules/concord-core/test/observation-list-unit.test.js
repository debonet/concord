"use strict";

const { aListObsBad } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-99gqqj
/* {#ut-kjw9vq} */ test( "registers malformed observations as list 34 and retains each preformatted diagnostic", () => {
  const aEntry = {
    sLine: "observations.md:7  Malformed observation heading  (empty title)"
  };

  expect( aListObsBad.nList ).toBe( 34 );
  expect( aListObsBad.sKey ).toBe( "vaObsBad" );
  expect( aListObsBad.fsLine( aEntry )).toBe( aEntry.sLine );
});
