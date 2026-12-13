"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/spec-map.js" );

// @proves s-h8i6xs
/* {#it-q8w6x2} */ test( "legacy clear-cache rejects extra arguments without clearing", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "..", "tmp", "spec-map-clear-cache-compat-" )
  );
  const sPathEntry = path.join(
    sDirRoot, ".git", "spec-map", "cache", "entry.bin"
  );
  fs.mkdirSync( path.dirname( sPathEntry ), { recursive: true } );
  fs.writeFileSync( sPathEntry, "cached data" );
  let sOut = "";
  let sErr = "";

  try{
    const cExit = fzMain(
      [ "--clear-cache", "--hashes" ], sDirRoot,
      ( sText ) => { sOut += sText; },
      ( sText ) => { sErr += sText; }
    );

    expect( cExit ).toBe( 2 );
    expect( sOut ).toBe( "" );
    expect( sErr ).toMatch( /spec-map is deprecated/ );
    expect( sErr ).toMatch( /usage: concord clean/ );
    expect( fs.readFileSync( sPathEntry, "utf8" )).toBe( "cached data" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
