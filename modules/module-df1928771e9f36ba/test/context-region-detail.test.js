"use strict";

const { fsRegionDetail } = require( "../scripts/context.js" );

// @spec modules/module-df1928771e9f36ba/specs/context.md
// @spec specs/artifact-markers.md
// @proves s-z3q5vp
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
