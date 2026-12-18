"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { SuiteRunner } = require( "../scripts/spec-coverage-measure.js" );

// @proves s-yvjexk
/* {#ut-d5h288} */ test( "fbCommand runs in the project root and reflects the process status", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/coverage-command-unit-" )
  );
  try{
    const runner = new SuiteRunner( sDirRoot, () => {} );
    const sSuccess = "process.exit( process.cwd() === "
      + JSON.stringify( sDirRoot ) + " ? 0 : 1 )";
    const sFailure = "process.exit( 3 )";

    expect( runner.fbCommand(
      process.execPath + " -e " + JSON.stringify( sSuccess )
    )).toBe( true );
    expect( runner.fbCommand(
      process.execPath + " -e " + JSON.stringify( sFailure )
    )).toBe( false );
  }
  finally{ fs.rmSync( sDirRoot, { recursive: true, force: true });}
});
