"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord.js" );

// @proves s-6v1maj
/* {#it-q8w6x2} */ test( "the retired command is rejected without clearing project data", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/concord-command-retirement-" )
  );
  let sOut = "";
  let sErr = "";

  try{
    const cExit = fzMain(
      [ "spec-map", "--clear-cache", "--hashes" ], sDirRoot,
      ( sText ) => { sOut += sText; },
      ( sText ) => { sErr += sText; }
    );

    expect( cExit ).toBe( 2 );
    expect( sOut ).toBe( "" );
    expect( sErr ).toMatch( /usage: concord <utility>/ );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
