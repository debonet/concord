"use strict";

const { faSourceRegion } = require( "../scripts/tree.js" );

// @spec specs/spec-map-line-types.md
// @proves s-hux5ev
/* {#ut-uvy7k1} */ test( "maps sidecar source ranges back to target lines", () => {
  const aFile = {
    bSide: true,
    sTextTarget: "first\nsecond\nthird\n",
    vnLineMap: [ null, 1, null, 2, 3 ]
  };

  expect( faSourceRegion( aFile, {
    nSourceStartLine: 2,
    nSourceEndLine: 5
  })).toEqual({
    nStartLine: 1,
    sText: "first\nsecond"
  });

  expect( faSourceRegion( aFile, {
    nSourceStartLine: 2,
    nSourceEndLine: 4,
    bSourceTargetRange: true
  })).toEqual({
    nStartLine: 2,
    sText: "second\nthird"
  });

  expect( faSourceRegion({
    ...aFile, vnLineMap: [ null, null, null ]
  }, {
    nSourceStartLine: 2,
    nSourceEndLine: 4
  })).toEqual({
    nStartLine: 2,
    sText: ""
  });

  expect( faSourceRegion({
    bSide: false,
    sText: "first\nsecond\nthird\n"
  }, {
    nSourceStartLine: 2,
    nSourceEndLine: 4
  })).toEqual({
    nStartLine: 2,
    sText: "second\nthird"
  });
});
