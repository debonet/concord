"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { fzMain } = require( "../scripts/spec-map.js" );

// @proves s-kmh8lt
// @proves s-f4i8dl
// @proves s-4n1l8p
// @proves s-3d7p0a
// @proves s-5d4w2n
// @proves s-c8p4kq
/* {#it-risbtf} */ test( "deprecated spec-map dispatches legacy options to canonical commands", () => {
  const vaCase = [
    [ [], "diagnostics", [] ],
    [ [ "specs/a.md" ], "diagnostics", [ "specs/a.md" ] ],
    [ [ "--hash", "s-abc123" ], "query", [ "--hash", "s-abc123" ] ],
    [ [ "--gate" ], "validate", [] ],
    [ [ "--validate", "--allow-file-wide" ],
      "validate", [ "--allow-file-wide" ] ],
    [ [ "--assign" ], "remap", [] ],
    [ [ "--clear-cache" ], "clean", [] ],
    [ [ "--split-parts" ], "concord-migrate", [ "--split-parts" ] ]
  ];

  vaCase.forEach(([ vsArg, sCommand, vsForward ]) => {
    const vaSpawn = [];
    let sErr = "";
    const cExit = fzMain(
      vsArg, "/project", () => {}, ( s ) => { sErr += s; },
      {
        sBin: "/package/bin",
        spawnSync: ( ...aArgs ) => {
          vaSpawn.push( aArgs );
          return { status: 7, stdout: "", stderr: "" };
        }
      }
    );
    assert.strictEqual( cExit, 7 );
    assert.deepStrictEqual( vaSpawn.map(( a ) => a[ 1 ]), [[
      `/package/bin/${sCommand}`, ...vsForward
    ]]);
    assert.strictEqual(
      sErr.match( /warning: spec-map is deprecated/g ).length, 1
    );
  });
});

// @proves s-y4a1a1
/* {#it-rj4vdi} */ test( "the migration guide documents the compatibility window and retired options", () => {
  const sGuide = fs.readFileSync(
    path.join( __dirname, "..", "docs", "migration-20261211.md" ), "utf8"
  );
  expect( sGuide ).toContain( "through 2027-01-11" );
  expect( sGuide ).toContain( "A release dated\n2027-01-12 or later removes it" );
  expect( sGuide ).toContain( "--cache-checksum" );
  expect( sGuide ).toContain( "concord clean" );
  expect( fs.existsSync( path.join( __dirname, "..", "bin", "spec-map" )))
    .toBe( true );
});

/* {#it-wmtujf} */ test( "deprecated adapter imports its compatibility parser", () => {
  const sPathAdapter = path.join( __dirname, "..", "scripts", "spec-map.js" );
  const sAdapter = fs.readFileSync( sPathAdapter, "utf8" );
  const aModule = { exports: {} };
  const vsRequired = [];
  vm.runInNewContext( sAdapter, {
    module: aModule,
    __dirname: path.dirname( sPathAdapter ),
    process,
    require: ( sName ) => {
      vsRequired.push( sName );
      if( sName === "path" ){ return path; }
      if( sName === "child_process" ){
        return { spawnSync: () => ({ status: 0 }) };
      }
      if( sName === "./spec-map-compat-options.js" ){
        return require( "../scripts/spec-map-compat-options.js" );
      }
      throw new Error( "unexpected adapter dependency: " + sName );
    }
  }, { filename: sPathAdapter });

  expect( vsRequired ).toEqual([
    "path", "child_process", "./spec-map-compat-options.js"
  ]);
  expect( Object.keys( aModule.exports ).sort()).toEqual([
    "faCommand", "fzMain", "sUsage"
  ]);
});
