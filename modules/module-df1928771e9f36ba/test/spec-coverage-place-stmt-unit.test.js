"use strict";

const path = require( "path" );
const { SourceMapGenerator } = require( "source-map" );
const { fvtPlaceForStmt } = require(
  "../scripts/spec-coverage-collect.js"
);

const sDirRoot = path.join( __dirname, "../../.." );
const sPathBundle = path.join( sDirRoot, "tmp", "coverage-bundle.js" );
const sSource = "modules/module-df1928771e9f36ba/scripts";
const vaPos = [{ line: 1, column: 0 }];

const fxMap = ( sSource, nLine ) => {
  const aMap = new SourceMapGenerator({ file: "coverage-bundle.js" });
  aMap.addMapping({
    generated: { line: 1, column: 0 },
    original: { line: nLine, column: 0 },
    source: sSource
  });
  return aMap.toJSON();
};

// @proves s-igoasz
/* {#ut-em9r6j} */ test( "coverage positions map to in-scope source and reject unmapped or out-of-scope positions", () => {
  expect( fvtPlaceForStmt({
    sDirRoot,
    sPathAbs: path.join( sDirRoot, sSource, "direct.js" ),
    vaPos: [{ line: 3, column: 2 }, { line: 8, column: 0 }],
    xMap: null,
    index: null
  })).toEqual([[ sSource + "/direct.js", 3 ], [ sSource + "/direct.js", 8 ]]);

  expect( fvtPlaceForStmt({
    sDirRoot,
    sPathAbs: sPathBundle,
    vaPos,
    xMap: fxMap( "../modules/module-df1928771e9f36ba/scripts/original.js", 12 ),
    index: null
  })).toEqual([[ sSource + "/original.js", 12 ]]);

  expect( fvtPlaceForStmt({
    sDirRoot,
    sPathAbs: path.join( sDirRoot, sSource, "generated.js" ),
    vaPos,
    xMap: fxMap( "./original.js", 12 ),
    index: { faSource: () => ({ anLine: new Set([ 11 ]) }) }
  })).toEqual([ null ]);

  expect( fvtPlaceForStmt({
    sDirRoot, sPathAbs: sPathBundle, vaPos, xMap: null, index: null
  })).toEqual([ null ]);

  expect( fvtPlaceForStmt({
    sDirRoot,
    sPathAbs: sPathBundle,
    vaPos,
    xMap: fxMap( "../tmp/outside.js", 12 ),
    index: null
  })).toEqual([ null ]);
});

// @proves s-igoasz
/* {#ut-4vuj0f} */ test( "built-bundle source maps attribute execution to the mapped source line", () => {
  expect( fvtPlaceForStmt({
    sDirRoot,
    sPathAbs: sPathBundle,
    vaPos,
    xMap: fxMap( "../modules/module-df1928771e9f36ba/scripts/original.js", 12 ),
    index: null
  })).toEqual([[ sSource + "/original.js", 12 ]]);

  expect( fvtPlaceForStmt({
    sDirRoot,
    sPathAbs: sPathBundle,
    vaPos,
    xMap: fxMap( "../tmp/outside.js", 12 ),
    index: null
  })).toEqual([ null ]);
});
