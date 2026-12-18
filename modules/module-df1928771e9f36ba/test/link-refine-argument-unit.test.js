"use strict";

const { fzMain } = require( "../scripts/link-refine.js" );
const path = require( "path" );

const sDirRoot = path.join( __dirname, "../../.." );
const sUsage = "usage: concord migrate link-refine --count [--shard <index>/<fanout>]"
  + " | --next [--shard <index>/<fanout>]"
  + " | --mark <review_id> keep [--shard <index>/<fanout>]\n";

// @proves s-7q4zt1
/* {#ut-u6kb8f} */ test( "rejects malformed action shapes with usage before reading project state", () => {
  for( const vaArg of [
    [], [ "--unknown" ], [ "--count", "--next" ], [ "--count", "extra" ],
    [ "--mark" ], [ "--mark", "bad", "keep" ]
  ]){
    let sStdout = "", sStderr = "";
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
/* {#ut-al1wk2} */ test( "prints usage and exits 2 when shard parsing rejects a value", () => {
  let sStdout = "", sStderr = "";
  const cExit = fzMain(
    [ "--count", "--shard", "1/2" ], sDirRoot,
    ( sText ) => { sStdout += sText; },
    ( sText ) => { sStderr += sText; },
    { faShardParsed: () => null }
  );

  expect( cExit ).toBe( 2 );
  expect( sStdout ).toBe( "" );
  expect( sStderr ).toBe( sUsage );
});
