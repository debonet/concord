"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/link-refine.js" );
const { fsConcordJson } = require( "../../../test/concord-fixture.js" );

const sDirRoot = path.join( require("path").resolve(__dirname, "../../../test"), ".." );
const sUsage = "usage: concord migrate link-refine --count [--shard <index>/<fanout>]"
  + " | --next [--shard <index>/<fanout>]"
  + " | --mark <review_id> keep [--shard <index>/<fanout>]\n";

// @proves s-7q4zt1
/* {#it-dza3iq} */ test( "rejects malformed and conflicting action arguments before reading project state", () => {
  for( const vaArg of [
    [],
    [ "--unknown" ],
    [ "--count", "--next" ],
    [ "--count", "extra" ],
    [ "--mark" ],
    [ "--mark", "bad", "keep" ],
    [ "--mark", "link-0000000000000000", "discard" ]
  ]){
    let sStdout = "";
    let sStderr = "";
    const cExit = fzMain(
      vaArg, sDirRoot,
      ( sText ) => { sStdout += sText; },
      ( sText ) => { sStderr += sText; }
    );

    expect( cExit ).toBe( 2 );
    expect( sStdout ).toBe( "" );
    expect( sStderr ).toBe( sUsage );
  }
});

// @proves s-ttcl29
// @proves s-7q4zt1
/* {#it-bhmelu} */ test( "malformed shard values print usage and return exit code 2", () => {
  for( const vaArg of [
    [],
    [ "--unknown" ],
    [ "--count", "--next" ],
    [ "--count", "extra" ],
    [ "--mark" ],
    [ "--mark", "bad", "keep" ],
    [ "--mark", "link-0000000000000000", "discard" ]
  ]){
    let sStdout = "";
    let sStderr = "";
    const cExit = fzMain(
      vaArg, sDirRoot,
      ( sText ) => { sStdout += sText; },
      ( sText ) => { sStderr += sText; }
    );

    expect( cExit ).toBe( 2 );
    expect( sStdout ).toBe( "" );
    expect( sStderr ).toBe( sUsage );
  }

  for( const sShard of [ "", "0/2", "3/2", "1/0", "x/2", "1/2/3", "-1/2", "1/-2" ] ){
    let sStdout = "";
    let sStderr = "";
    const cExit = fzMain(
      [ "--count", "--shard", sShard ], sDirRoot,
      ( sText ) => { sStdout += sText; },
      ( sText ) => { sStderr += sText; }
    );

    expect( cExit ).toBe( 2 );
    expect( sStdout ).toBe( "" );
    expect( sStderr ).toBe( sUsage );
  }

  let sStdout = "";
  let sStderr = "";
  expect( fzMain(
    [ "--count", "--shard", 2 ], sDirRoot,
    ( sText ) => { sStdout += sText; },
    ( sText ) => { sStderr += sText; }
  )).toBe( 2 );
  expect( sStdout ).toBe( "" );
  expect( sStderr ).toBe( sUsage );
});

// @proves s-f1q8z3
/* {#it-ni3ufi} */ test.each([
  [ "{ not json\n", "concord.json is not one JSON object" ],
  [ fsConcordJson({ name: 3 }), "name is not a non-empty string" ]
])( "invalid project settings return one diagnostic and stop link refinement", (
  sConfig, sProblem
) => {
  const sDirRoot = fs.mkdtempSync(
    path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/link-refine-config-" )
  );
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
    expect( sStderr ).toContain( sProblem );
    expect( sStderr.split( "\n" ).filter( Boolean )).toHaveLength( 1 );
    expect( fs.readFileSync( sPathConfig, "utf8" )).toBe( sConfig );
    expect( fs.readdirSync( sDirRoot )).toEqual([ "concord.json" ]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
