"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faDispatchPlan, fzMain: fzConcord } = require( "../scripts/concord.js" );
const { asCommands, fsBinaryForCommand } = require(
  "../scripts/concord-command-dispatch.js"
);
const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-c3vnno
// @proves s-39o0xv
// @proves s-7xbrt6
// @proves s-yk5sse
// @proves s-6v1maj
// @proves s-rm0011
// @proves s-887d80
/* {#ut-bfkqcp} */ test( "concord prints help and rejects unknown utilities", () => {
  let sOut = "";
  let sErr = "";
  assert.strictEqual(
    fzConcord( [], "/project", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }),
    0
  );
  assert.match( sOut, /usage: concord <utility>/ );
  assert.match( sOut, /validate/ );
  assert.match( sOut, /find-conflicts/ );
  assert.match( sOut, /query/ );
  assert.match( sOut, /get/ );
  assert.match( sOut, /find/ );
  assert.match( sOut, /diagnostics/ );
  assert.match( sOut, /propose-modules/ );
  assert.match( sOut, /validate-modules/ );
  assert.match( sOut, /remove/ );
  assert.doesNotMatch( sOut, /spec-map/ );
  assert.match( sOut, /migrate/ );
  assert.match( sOut, /modules/ );
  assert.doesNotMatch( sOut, /spec-conflicts/ );
  assert.match( sOut, /remap/ );
  assert.doesNotMatch( sOut, /reamp/ );
  assert.match( sOut, /clean/ );
  assert.strictEqual( sErr, "" );

  sOut = "";
  assert.strictEqual(
    fzConcord( [ "missing" ], "/project", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }),
    2
  );
  assert.strictEqual( sOut, "" );
  assert.match( sErr, /usage: concord <utility>/ );

  sErr = "";
  assert.strictEqual(
    fzConcord( [ "spec-conflicts" ], "/project", () => {},
      ( s ) => { sErr += s; }),
    2
  );
  assert.match( sErr, /usage: concord <utility>/ );

  sErr = "";
  assert.strictEqual(
    fzConcord( [ "spec-map" ], "/project", () => {},
      ( s ) => { sErr += s; }),
    2
  );
  assert.match( sErr, /usage: concord <utility>/ );
});



// @proves s-ct2say
/* {#ut-m3ts4a} */ test( "migrate help returns before utility dispatch", () => {
  let bSpawned = false;
  let sOut = "";
  const nExit = fzConcord(
    [ "migrate", "--help" ], "/project",
    ( s ) => { sOut += s; }, () => {},
    { spawnSync: () => { bSpawned = true; return { status: 1 }; } }
  );
  assert.strictEqual( nExit, 0 );
  assert.strictEqual(
    sOut,
    "usage: concord migrate [--split-parts | --strip-motive-hashes | module-directories [--apply] | link-propose ... | link-refine ... | test-refine ...]\n"
  );
  assert.strictEqual( bSpawned, false );
});

// @proves s-pa182t
// @proves s-al3hui
// @proves s-xcy77w
/* {#ut-637cwd} */ test( "concord inherits dispatched utility stderr", () => {
  let aSpawn = null;
  const nExit = fzConcord(
    [ "validate" ], "/project", () => {}, () => {},
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: ( ...aArgs ) => { aSpawn = aArgs; return { status: 0 }; }
    }
  );
  assert.strictEqual( nExit, 0 );
  assert.strictEqual( aSpawn[ 2 ].stdio, "inherit" );
  assert.strictEqual( aSpawn[ 2 ].env.CONCORD_TIMING_COMMAND, "validate" );
  assert.strictEqual( aSpawn[ 2 ].env.CONCORD_TIMING_ENTRY, "/package/bin/validate" );

  let sError = "";
  const nErrorExit = fzConcord(
    [ "diagnostics" ], "/project", () => {}, ( s ) => { sError += s; },
    {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: () => ({ error: new Error( "executable missing" ) })
    }
  );
  assert.strictEqual( nErrorExit, 1 );
  assert.strictEqual( sError, "concord: unable to run diagnostics: executable missing\n" );
});



// @proves s-t99cvq
/* {#ut-vb4obw} */ test( "the package manifest exposes Concord's public name and CLI", () => {
  const aPackage = JSON.parse( fs.readFileSync(
    path.join( __dirname, "../../../package.json" ), "utf8"
  ));
  assert.strictEqual( aPackage.name, "@debonet/concord" );
  assert.deepStrictEqual( aPackage.bin, { concord: "bin/concord" });
  assert.strictEqual( aPackage.private, undefined );
});




// @proves s-7xbrt6
// @proves s-rm0011
// @proves s-rm0008
/* {#ut-s7cl12} */ test( "find-conflicts dispatch resolves to the public utility binary", () => {
  expect( faDispatchPlan(
    [ "find-conflicts", "--limit", "5" ], "/package/bin",
    { asCommands, fsBinaryForCommand }
  )).toEqual({
    sCommandPath: "/package/bin/find-conflicts",
    vsForward: [ "--limit", "5" ]
  });
  expect( faDispatchPlan([ "remove", "#s-abcdef" ], "/package/bin",
    { asCommands, fsBinaryForCommand }))
    .toEqual({
      sCommandPath: "/package/bin/concord-remove",
      vsForward: [ "#s-abcdef" ]
    });
});

// @proves s-nur3h4
/* {#ut-0v2n6w} */ test( "the published package exposes only the concord executable", () => {
  const aPackage = JSON.parse( fs.readFileSync(
    path.join( sDirRepo, "package.json" ), "utf8"
  ));
  assert.deepStrictEqual( aPackage.bin, { concord: "bin/concord" });
});
