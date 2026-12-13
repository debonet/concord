"use strict";

const { fnOffsetAt } = require( "../scripts/spec-map-index.js" );

// @proves s-ixasv4
/* {#ut-swi91n} */ test( "maps a text offset through the segment containing it", () => {
  const aCtx = { vnLineStart: [ 0, 50, 100 ] };
  const aBlock = {
    sText: "alpha\nbeta",
    vaSeg: [
      { nLine: 0, nCol: 5, nStart: 0 },
      { nLine: 1, nCol: 2, nStart: 6 }
    ]
  };

  expect( fnOffsetAt( aCtx, aBlock, 2 )).toBe( 7 );
  expect( fnOffsetAt( aCtx, aBlock, 8 )).toBe( 54 );
});
