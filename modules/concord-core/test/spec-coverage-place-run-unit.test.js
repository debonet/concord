"use strict";

const path = require( "path" );
const { LineUnits, fPlaceRun } = require( "../scripts/spec-coverage-collect.js" );

// @proves s-2c5too
/* {#ut-4goth2} */ test( "a built bundle without a source map is recorded as unmeasured for its test", () => {
  const units = new LineUnits();
  const sDirRoot = path.join( __dirname, "../../.." );
  const sPathAbs = path.join( sDirRoot, "dist", "no-map.js" );

  fPlaceRun( units, {
    sDirRoot,
    sPathAbs,
    vaPos: [{ line: 4, column: 0 }],
    xMap: null,
    index: null,
    vvnUnit: [[ 0 ]]
  });

  expect( units.fvaUnmeasured( 1 )).toEqual([{
    sKind: "bundle",
    sText: "dist/no-map.js",
    vnUnit: [ 0 ]
  }]);
  expect( units.faFile( 1 )).toEqual({});
});
