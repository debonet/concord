"use strict";

const { faCommand, fzMain } = require( "../scripts/spec-map.js" );

// @proves s-dsiqit
// @proves s-6j4v9q
// @proves s-y4a1a1
/* {#ut-ojptst} */ test( "cache-checksum command handling is ordered, single-use, and aborts on clean failure", () => {
  const vaSpawn = [];
  let sOut = "";
  let sErr = "";
  const cExit = fzMain(
    [ "--cache-checksum", "--hash", "s-example" ], "/project",
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    {
      sBin: "/package/bin",
      spawnSync: ( ...aArgs ) => {
        vaSpawn.push( aArgs );
        return vaSpawn.length === 1
          ? { status: 0, stdout: "", stderr: "cache warning\n" }
          : { status: 9, stdout: "query report\n", stderr: "query error\n" };
      }
    }
  );
  expect( cExit ).toBe( 9 );
  expect( vaSpawn.map(( a ) => a[ 1 ])).toEqual([
    [ "/package/bin/clean" ],
    [ "/package/bin/query", "--hash", "s-example" ]
  ]);
  expect( vaSpawn.every(( a ) => a[ 2 ].cwd === "/project" )).toBe( true );
  expect( vaSpawn.every(( a ) => a[ 2 ].encoding === "utf8" )).toBe( true );
  expect( sOut ).toBe( "query report\n" );
  expect( sErr.match( /warning: spec-map is deprecated/g )).toHaveLength( 1 );
  expect( sErr ).toContain( "removed from releases dated 2027-01-12 or later" );
  expect( sErr ).toContain( "cache warning\n" );
  expect( sErr ).toContain( "query error\n" );

  const vaFailedClean = [];
  expect( fzMain(
    [ "--cache-checksum", "--hash", "s-example" ], "/project",
    () => {}, () => {}, {
      sBin: "/package/bin",
      spawnSync: ( ...aArgs ) => {
        vaFailedClean.push( aArgs );
        return { status: 3, stdout: "", stderr: "clean failed\n" };
      }
    }
  )).toBe( 3 );
  expect( vaFailedClean ).toHaveLength( 1 );
  expect( vaFailedClean[ 0 ][ 1 ]).toEqual([ "/package/bin/clean" ]);
});
