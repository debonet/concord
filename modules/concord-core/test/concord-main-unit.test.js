"use strict";

const assert = require( "assert" );
const { fzMain } = require( "../scripts/concord.js" );

// @proves s-pt83jx
/* {#ut-88x4qn} */ test( "fzMain prints the package version without dispatch", () => {
  let sOut = "";
  let sErr = "";
  const xResult = fzMain(
    [ "--version" ], "/missing-project",
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
      sDirBin: "/package/bin",
      sNode: "/node",
      spawnSync: () => { throw new Error( "version must not dispatch" ); }
    }
  );
  expect( xResult ).toBe( 0 );
  expect( sOut ).toBe( require( "../../../package.json" ).version + "\n" );
  expect( sErr ).toBe( "" );
});

// @proves s-0scrxa
// @proves s-39o0xv
// @proves s-4pq89a
// @proves s-4pyvbb
// @proves s-d7r8mf
// @proves s-qwhv92
// @proves s-ssquhw
// @proves s-wq42my
// @proves s-kfjm7a
// @proves s-6v1maj
// @proves s-9r4b2q
// @proves s-4pq89a
// @proves s-yk5sse
/* {#ut-c6457p} */ test( "fzMain handles usage and runs mapped utilities in the caller context", () => {
  let sOut = "";
  let sErr = "";
  let aSpawn = null;
  const aDeps = {
    sDirBin: "/package/bin",
    sNode: "/node",
    spawnSync: ( ...aArgs ) => {
      aSpawn = aArgs;
      return { status: 7 };
    }
  };

  assert.strictEqual(
    fzMain( [], "/project", ( s ) => { sOut += s; }, () => {}, aDeps ),
    0
  );
  assert.match( sOut, /usage: concord <utility>/ );
  assert.strictEqual( aSpawn, null );

  sOut = "";
  assert.strictEqual(
    fzMain( [ "--help" ], "/project", ( s ) => { sOut += s; }, () => {}, aDeps ),
    0
  );
  assert.match( sOut, /usage: concord <utility>/ );
  assert.strictEqual( aSpawn, null );

  assert.strictEqual(
    fzMain( [ "missing" ], "/project", () => {}, ( s ) => { sErr += s; }, aDeps ),
    2
  );
  assert.match( sErr, /usage: concord <utility>/ );
  assert.strictEqual( aSpawn, null );

  sErr = "";
  assert.strictEqual(
    fzMain( [ "spec-conflicts" ], "/project", () => {},
      ( s ) => { sErr += s; }, aDeps ),
    2
  );
  assert.match( sErr, /usage: concord <utility>/ );
  assert.strictEqual( aSpawn, null );

  [
    [ [ "migrate", "--split-parts" ], "/package/bin/concord-migrate", [ "--split-parts" ] ],
    [ [ "review-content", "--count" ], "/package/bin/review-content", [ "--count" ] ],
    [ [ "context", "--for", "architect" ], "/package/bin/context", [ "--for", "architect" ] ],
    [ [ "link-refine", "--next" ], "/package/bin/link-refine", [ "--next" ] ],
    [ [ "remap", "--assign" ], "/package/bin/remap", [ "--assign" ] ],
    [ [ "clean", "--clear-cache" ], "/package/bin/clean", [ "--clear-cache" ] ],
    [ [ "query", "--sid", "s-123456" ], "/package/bin/query", [ "--sid", "s-123456" ] ],
  ].forEach(([ vsArg, sCommandPath, vsForward ]) => {
    aSpawn = null;
    assert.strictEqual(
      fzMain( vsArg, "/project", () => {}, () => {}, aDeps ),
      7
    );
    assert.equal( aSpawn[ 0 ], "/node" );
    assert.deepStrictEqual( aSpawn[ 1 ], [ sCommandPath, ...vsForward ] );
    assert.equal( aSpawn[ 2 ].cwd, "/project" );
    assert.equal( aSpawn[ 2 ].stdio, "inherit" );
    assert.equal( aSpawn[ 2 ].env.CONCORD_TIMING_COMMAND, vsArg[ 0 ] );
    assert.equal( aSpawn[ 2 ].env.CONCORD_TIMING_ENTRY, sCommandPath );
  });

  for( const vsArg of [
    [ "reamp", "--assign" ],
    [ "spec-map", "--hash", "s-123456" ],
    [ "spec-map", "--assign" ],
    [ "spec-map", "--clear-cache" ]
  ]){
    aSpawn = null;
    sErr = "";
    assert.strictEqual(
      fzMain( vsArg, "/project", () => {}, ( s ) => { sErr += s; }, aDeps ),
      2
    );
    assert.match( sErr, /usage: concord <utility>/ );
    assert.strictEqual( aSpawn, null );
  }

  aSpawn = null;
  assert.strictEqual(
    fzMain( [ "find-conflicts", "--count" ], "/project", () => {},
      () => {}, aDeps ),
    7
  );
  assert.equal( aSpawn[ 0 ], "/node" );
  assert.deepStrictEqual( aSpawn[ 1 ], [ "/package/bin/find-conflicts", "--count" ] );
  assert.equal( aSpawn[ 2 ].cwd, "/project" );
  assert.equal( aSpawn[ 2 ].stdio, "inherit" );
  assert.equal( aSpawn[ 2 ].env.CONCORD_TIMING_COMMAND, "find-conflicts" );
  assert.equal( aSpawn[ 2 ].env.CONCORD_TIMING_ENTRY,
    "/package/bin/find-conflicts" );
});
