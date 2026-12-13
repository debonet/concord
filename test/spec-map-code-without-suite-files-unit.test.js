"use strict";

const path = require( "path" );
const { fvaCodeWithoutSuiteFiles } = require( "../scripts/spec-map-index.js" );

// @proves s-sg7zoy
/* {#ut-e801j7} */ test( "suite files are excluded from implementation-file discovery", () => {
  const sDirRoot = path.join( "/project" );
  const sDirTest = path.join( sDirRoot, "test" );
  const aSource = { sPath: path.join( sDirRoot, "src", "main.js" ) };
  const aTest = { sPath: path.join( sDirTest, "main.test.js" ) };
  const aPrefix = { sPath: path.join( sDirRoot, "test-support", "helper.js" ) };
  const aSidecar = { sPath: path.join( sDirTest, "metadata.json" ), bSide: true };
  const vaGuided = [ aSource, aTest, aPrefix, aSidecar ];

  const vaCiter = fvaCodeWithoutSuiteFiles( vaGuided, [ sDirTest ] );

  expect( vaCiter ).toEqual([ aSource, aPrefix, aSidecar ]);
  expect( vaGuided ).toEqual([ aSource, aTest, aPrefix, aSidecar ]);
});
