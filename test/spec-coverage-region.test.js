"use strict";

const { fvaRegionForFile } = require( "../scripts/spec-coverage-measure.js" );

// @proves s-e31j3s
/* {#ut-zlznto} */ test( "coverage regions merge matching unit sets across comments and split when they differ", () => {
  const sText = [
    "const a = 1;",
    "",
    "// comment between executed lines",
    "const b = 2;",
    "const c = 3;",
    "const d = 4;",
    ""
  ].join( "\n" );
  const aasnUnit = new Map([
    [ 6, new Set([ 8 ]) ],
    [ 4, new Set([ 7 ]) ],
    [ 1, new Set([ 7 ]) ],
    [ 5, new Set([ 8 ]) ],
    [ 0, new Set([ 99 ]) ],
    [ 8, new Set([ 99 ]) ]
  ]);

  expect( fvaRegionForFile( "src/sample.js", sText, aasnUnit ))
    .toMatchObject([
      { sPath: "src/sample.js", nFirst: 1, nLast: 4, vnUnit: [ 7 ] },
      { sPath: "src/sample.js", nFirst: 5, nLast: 6, vnUnit: [ 8 ] }
    ]);
});
