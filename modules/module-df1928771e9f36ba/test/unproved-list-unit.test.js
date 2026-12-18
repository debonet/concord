"use strict";

const { aListUnproved } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-emmdvh
/* {#ut-dvu431} */ test( "configures list 7 for unresolved statement proof", () => {
  expect([ aListUnproved.nList, aListUnproved.sKey, aListUnproved.bComplete ])
    .toEqual([ 7, "vaUnproved", true ]);
  expect( aListUnproved.fsLine({
    sId: "s-open01", bNotImplemented: false,
    sPath: "specs/a.md", nLine: 5
  })).toBe( "s-open01  specs/a.md:5" );
});
