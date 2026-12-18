"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faLookupIndex } = require(
  "../modules/module-df1928771e9f36ba/scripts/tag-retrieval-cache.js"
);
const { faContextModel } = require(
  "../modules/module-df1928771e9f36ba/scripts/project-relationship-context.js"
);
const { fzMain } = require(
  "../modules/module-df1928771e9f36ba/scripts/concord-remove.js"
);
const { fWriteConcord, sPathConcord } = require( "./concord-fixture.js" );
const { spawnSync } = require( "child_process" );

const sTmp = path.resolve( __dirname, "../tmp" );
fs.mkdirSync( sTmp, { recursive: true });

// @proves s-rm0008
/* {#it-n5p6q7} */ test( "master dispatch reaches the remove binary", () => {
  const aRun = spawnSync( process.execPath,
    [ sPathConcord, "remove", "--help" ], { cwd: path.dirname( sPathConcord ),
      encoding: "utf8" });
  expect( aRun.status ).toBe( 0 );
  expect( aRun.stdout ).toContain( "usage: concord remove" );
});

// @proves s-rm0003
// @proves s-rm0004
// @proves s-rm0005
// @proves s-rm0006
// @proves s-rm0007
// @proves s-rm0009
// @proves s-rm0010
/* {#it-k2m3n4} */ test( "blocks live references, then removes a detached batch and invalidates indexes", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-remove-" ));
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "intent" ), { recursive: true });
    fWriteConcord( sRoot, {
      spec_directories: [ "specs" ], intent_directories: [ "intent" ]
    });
    fs.writeFileSync( path.join( sRoot, "intent/intent.md" ),
      "# Intent\n\n{#m-abc123} First motive.\n\n{#m-def456} Second motive.\n" );
    const sSpec = "# Contract\n\nStatement ids: complete\n\n"
      + "## Purpose\n\n* {#s-aaa111 <m-abc123} First obligation.\n"
      + "* {#s-bbb222 <m-def456} Second obligation.\n";
    const sSpecPath = path.join( sRoot, "specs/contract.md" );
    fs.writeFileSync( sSpecPath, sSpec );
    const fLookup = ( sPath ) => faLookupIndex(
      sPath, ( sProject ) => faContextModel(
        sProject, { bUseParseCache: false }
      )
    );
    const fRun = ( vsArg, aMore = {}) => {
      let sOut = "", sErr = "";
      const nExit = fzMain(
        vsArg, sRoot, ( s ) => { sOut += s;}, ( s ) => { sErr += s;},
        { faLookupIndex: fLookup, ...aMore }
      );
      return { nExit, sOut, sErr };
    };
    const aBlocked = fRun([ "#m-abc123" ]);
    expect( aBlocked.nExit ).toBe( 1 );
    expect( aBlocked.sErr ).toContain( "#s-aaa111" );
    expect( fs.readFileSync( sSpecPath, "utf8" )).toBe( sSpec );

    const aCacheFailure = fRun([ "#s-bbb222" ], {
      fClearCache: () => { throw new Error( "cache unavailable" ); }
    });
    expect( aCacheFailure.nExit ).toBe( 1 );
    expect( aCacheFailure.sErr ).toContain( "unable to invalidate cache" );
    expect( fs.readFileSync( sSpecPath, "utf8" )).toBe( sSpec );

    const aCache = fLookup( sRoot ).aCache;
    expect( aCache.vaById.some(([ sId ]) => sId === "#s-aaa111" )).toBe( true );
    let bCleared = false;
    const aRemoved = fRun([ "#s-aaa111", "#m-abc123" ], {
      fClearCache: ( sPath ) => {
        bCleared = true;
        require( "../modules/module-df1928771e9f36ba/scripts/parse-cache.js" )
          .fClearCache( sPath );
      }
    });
    expect( aRemoved.nExit ).toBe( 0 );
    expect( aRemoved.sErr ).toBe( "" );
    expect( bCleared ).toBe( true );
    expect( aRemoved.sOut ).toContain( "#s-aaa111 specs/contract.md:" );
    expect( aRemoved.sOut ).toContain( "#m-abc123 intent/intent.md:" );
    expect( fs.readFileSync( sSpecPath, "utf8" )).not.toContain( "s-aaa111" );
    expect( fs.readFileSync( sSpecPath, "utf8" )).toContain( "s-bbb222" );
    expect( fs.existsSync( path.join(
      sRoot, "tmp/concord/cache/tag-lookup.json"
    ))).toBe( false );
    const aAfter = fLookup( sRoot ).aCache;
    expect( aAfter.vaById.some(([ sId ]) => sId === "#s-aaa111" )).toBe( false );
    expect( aAfter.vaById.some(([ sId ]) => sId === "#s-bbb222" )).toBe( true );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
