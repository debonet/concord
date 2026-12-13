"use strict";

const { faCommand, fzMain } = require( "../scripts/spec-map.js" );

// @proves s-x0wx02
// @proves s-5d4w2n
// @proves s-c8p4kq
/* {#ut-thd8bd} */ test( "deprecated --gate is an alias for the full validate command", () => {
  expect( faCommand([ "--gate" ])).toEqual({
    sCommand: "validate", vsForward: []
  });
  expect( faCommand([ "--gate", "--hashes" ])).toBeNull();

  const vaSpawn = [];
  const vaErr = [];
  let sOut = "";
  const cExit = fzMain(
    [ "--gate" ], "/project", ( s ) => { sOut += s; },
    ( s ) => { vaErr.push( s ); },
    {
      sBin: "/package/bin",
      spawnSync: ( ...aArgs ) => {
        vaSpawn.push( aArgs );
        return { status: 7, stdout: "validate output\n", stderr: "validate error\n" };
      }
    }
  );
  expect( cExit ).toBe( 7 );
  expect( vaSpawn.map(( a ) => a[ 1 ])).toEqual([
    [ "/package/bin/validate" ]
  ]);
  expect( sOut ).toBe( "validate output\n" );
  expect( vaErr.filter(( s ) => /spec-map is deprecated/.test( s ))).toHaveLength( 1 );
  expect( vaErr[ 1 ]).toBe( "validate error\n" );
});
