"use strict";

const { aListCitationDangling } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-m4ejnc
/* {#ut-umdziu} */ test( "dangling-citation report list names list 35 and uses the citation line", () => {
  expect( aListCitationDangling.nList ).toBe( 35 );
  expect( aListCitationDangling.sKey ).toBe( "vaCitationDangling" );
  expect( aListCitationDangling.fsLine({
    sLine: "specs/example.md:4  o-missing"
  })).toBe( "specs/example.md:4  o-missing" );
});
