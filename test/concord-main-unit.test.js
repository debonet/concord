"use strict";

const assert = require( "assert" );
const { fzMain } = require( "../scripts/concord.js" );

// @proves s-0scrxa
// @proves s-39o0xv
// @proves s-4pq89a
// @proves s-4pyvbb
// @proves s-d7r8mf
// @proves s-qwhv92
// @proves s-ssquhw
// @proves s-wq42my
// @proves s-kfjm7a
// @proves s-9f3pi6
// @proves s-k8m2qv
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
    assert.deepStrictEqual( aSpawn, [
      "/node", [ sCommandPath, ...vsForward ], { cwd: "/project", stdio: "inherit" }
    ]);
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
  assert.deepStrictEqual( aSpawn, [
    "/node", [ "/package/bin/find-conflicts", "--count" ],
    { cwd: "/project", stdio: "inherit" }
  ]);
});
