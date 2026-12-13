"use strict";

const { fsRegionDetail } = require( "../scripts/context.js" );

// @spec specs/context.md
// @spec specs/spec-map-line-types.md
// @proves s-hux5ev
// @proves s-tnw4o8
// @proves s-1efwfu
/* {#ut-2346f0} */ test( "sidecar region details map virtual lines to original target lines", () => {
  const aFile = {
    bSide: true,
    sTextTarget: "first\nsecond\nthird\n",
    vnLineMap: [ null, 1, null, 2, 3 ]
  };
  expect( fsRegionDetail( aFile, {
    nSourceStartLine: 2,
    nSourceEndLine: 5
  })).toBe( "1: first\n2: second" );
  expect( fsRegionDetail( aFile, {
    nSourceStartLine: 2,
    nSourceEndLine: 4,
    bSourceTargetRange: true
  })).toBe( "2: second\n3: third" );
  expect( fsRegionDetail({
    bSide: false,
    sText: "first\nsecond\nthird\n"
  }, {
    nSourceStartLine: 2,
    nSourceEndLine: 4
  })).toBe( "2: second\n3: third" );
});
