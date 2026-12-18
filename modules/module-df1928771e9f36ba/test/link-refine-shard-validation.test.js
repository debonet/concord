"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/link-refine.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

const sDirRoot = path.join( __dirname, "../../.." );
const sUsage = "usage: concord migrate link-refine --count [--shard <index>/<fanout>]"
  + " | --next [--shard <index>/<fanout>]"
  + " | --mark <review_id> keep [--shard <index>/<fanout>]\n";

// @proves s-f1q8z3
/* {#ut-2l1vdg} */ test( "fzMain rejects invalid project settings before its operation", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/link-refine-config-unit-" )
  );
  const sConfig = fsConcordJson({ name: 3 });
  try{
    const sPathConfig = path.join( sDirRoot, "concord.json" );
    fs.writeFileSync( sPathConfig, sConfig );
    let sStdout = "", sStderr = "";

    const cExit = fzMain(
      [ "--next" ], sDirRoot,
      ( sText ) => { sStdout += sText; },
      ( sText ) => { sStderr += sText; }
    );

    expect( cExit ).toBe( 2 );
    expect( sStdout ).toBe( "" );
    expect( sStderr ).toContain( "concord migrate link-refine: " );
    expect( sStderr ).toContain( "name is not a non-empty string" );
    expect( sStderr.split( "\n" ).filter( Boolean )).toHaveLength( 1 );
    expect( fs.readFileSync( sPathConfig, "utf8" )).toBe( sConfig );
    expect( fs.readdirSync( sDirRoot )).toEqual([ "concord.json" ]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
