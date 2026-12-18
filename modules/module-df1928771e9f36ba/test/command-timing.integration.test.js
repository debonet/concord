"use strict";

const { spawnSync } = require( "node:child_process" );
const path = require( "node:path" );
const sRoot = path.resolve( __dirname, "../../.." );

// @proves s-xcy77w
// @proves s-1wdy1l
/* {#it-jiqdyx} */ test( "project-model commands report measured loading, parsing, indexing, and analysis phases", () => {
  const aRun = spawnSync( process.execPath, [
    path.join( sRoot, "bin/concord" ), "diagnostics",
    "modules/module-df1928771e9f36ba/specs/concord-core/build.md"
  ], { cwd: sRoot, encoding: "utf8" });

  expect([ 0, 1 ]).toContain( aRun.status );
  for( const sPhase of [
    "configuration and cache setup",
    "source discovery and parsing",
    "relationship indexing",
    "analysis"
  ]){
    expect( aRun.stderr ).toMatch(
      new RegExp( `Concord phase \\[diagnostics\\]: ${sPhase} .*\\(\\d+ ms\\)` )
    );
  }
  expect( aRun.stderr.match( /Concord elapsed \[diagnostics\]/g )).toHaveLength( 1 );
  expect( aRun.stdout ).toContain( "test files with no owner line" );
});

// @proves s-xcy77w
// @proves s-1wdy1l
/* {#it-2xqbvl} */ test( "validation reports its analysis, integrity, and gate phases", () => {
  const aRun = spawnSync( process.execPath, [
    path.join( sRoot, "bin/concord" ), "validate"
  ], { cwd: sRoot, encoding: "utf8" });

  expect([ 0, 1 ]).toContain( aRun.status );
  for( const sPhase of [
    "configuration and cache setup",
    "source discovery and parsing",
    "relationship indexing",
    "analysis",
    "integrity and module validation",
    "validation"
  ]){
    expect( aRun.stderr ).toMatch(
      new RegExp( `Concord phase \\[validate\\]: ${sPhase} .*\\(\\d+ ms\\)` )
    );
  }
  expect( aRun.stderr.match( /Concord elapsed \[validate\]/g )).toHaveLength( 1 );
  expect( aRun.stdout ).toMatch( /Gate: (?:pass|refused)/ );
});

// @proves s-xcy77w
// @proves s-1wdy1l
/* {#ut-f5i3l4} */ test( "diagnostics includes a separately timed analysis phase", () => {
  const aRun = spawnSync( process.execPath, [
    path.join( sRoot, "bin/concord" ), "diagnostics",
    "modules/module-df1928771e9f36ba/specs/concord-core/build.md"
  ], { cwd: sRoot, encoding: "utf8" });
  expect([ 0, 1 ]).toContain( aRun.status );
  expect( aRun.stderr ).toMatch(
    /Concord phase \[diagnostics\]: analysis .*\(\d+ ms\)/
  );
});

// @proves s-xcy77w
// @proves s-1wdy1l
/* {#ut-lxqscj} */ test( "the shared context builder reports parsing and indexing phases", () => {
  const aRun = spawnSync( process.execPath, [
    path.join( sRoot, "bin/concord" ), "diagnostics",
    "modules/module-df1928771e9f36ba/specs/concord-core/build.md"
  ], { cwd: sRoot, encoding: "utf8" });
  expect([ 0, 1 ]).toContain( aRun.status );
  expect( aRun.stderr ).toMatch(
    /Concord phase \[diagnostics\]: source discovery and parsing .*\(\d+ ms\)/
  );
  expect( aRun.stderr ).toMatch(
    /Concord phase \[diagnostics\]: relationship indexing .*\(\d+ ms\)/
  );
});

// @proves s-xcy77w
// @proves s-1wdy1l
/* {#ut-j022ab} */ test( "validation includes separately timed integrity and gate phases", () => {
  const aRun = spawnSync( process.execPath, [
    path.join( sRoot, "bin/concord" ), "validate"
  ], { cwd: sRoot, encoding: "utf8" });
  expect([ 0, 1 ]).toContain( aRun.status );
  expect( aRun.stderr ).toMatch(
    /Concord phase \[validate\]: integrity and module validation .*\(\d+ ms\)/
  );
  expect( aRun.stderr ).toMatch(
    /Concord phase \[validate\]: validation .*\(\d+ ms\)/
  );
});
