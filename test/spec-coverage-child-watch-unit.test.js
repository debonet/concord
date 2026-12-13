"use strict";

const ChildWatch = require( "../scripts/spec-coverage-child-watch.js" );
const { sEnvV8, sKeyTest } = require(
  "../scripts/spec-coverage-window.js"
);

const sDirRun = "tmp/spec-coverage-child-watch-unit";
const sPathTest = "test/child.test.js";

// @proves s-exgipl
/* {#ut-0hmuev} */ test( "spawned child coverage keeps its source test context", () => {
  const watch = new ChildWatch( sDirRun, sPathTest );
  const aGlobal = {
    __concordCoverageCurrentCallsite: () => ({ nLine: 12, nColumn: 4 })
  };
  watch.xGlobal = aGlobal;
  watch.fEvent( "test_start", aGlobal );
  const vx = [ process.execPath, [ "-e", "0" ], {
    env: { [ sEnvV8 ]: "parent" }
  }];
  const vxResult = watch.fvxArgFor( "spawn", vx );

  expect( vxResult[ 2 ].env[ sEnvV8 ] ).toContain( "v8" );
  expect( watch.vaSpawn[ 0 ] ).toMatchObject({
    nKey: 0,
    nSourceLine: 12,
    nSourceColumn: 4,
    bCarried: true,
    bNode: true
  });
  expect( aGlobal[ Symbol.for( sKeyTest )]).toBe( 0 );
});

// @proves s-ddknwk
// @proves s-i5esri
/* {#ut-u062yy} */ test( "a child without the measurement environment is recorded "
  + "as unmeasured", () => {
  const watch = new ChildWatch( sDirRun, sPathTest );
  const vx = [ process.execPath, [ "-e", "0" ], {
    env: { PATH: process.env.PATH }
  }];

  expect( watch.fvxArgFor( "spawn", vx )).toBe( vx );
  expect( watch.vaSpawn[ 0 ] ).toMatchObject({
    sCommand: process.execPath + " -e 0",
    bCarried: false,
    bNode: true,
    sDirV8: null
  });
});

// @proves s-ifdflw
/* {#ut-mosfwq} */ test( "spawn arguments stay unchanged when instrumentation "
  + "cannot read options", () => {
  const watch = new ChildWatch( sDirRun, sPathTest );
  const aOptions = new Proxy({}, {
    get( aTarget, sKey ){
      if( sKey === "env" ){ throw new Error( "unreadable options" ); }
      return aTarget[ sKey ];
    }
  });
  const vx = [ process.execPath, [ "-e", "0" ], aOptions ];
  let vxReceived = null;
  const fWrapped = watch.fWrapped( "spawn", ( ...vxActual ) => {
    vxReceived = vxActual;
    return vxActual;
  });

  expect( fWrapped( ...vx )).toHaveLength( 3 );
  expect( vxReceived[ 0 ]).toBe( process.execPath );
  expect( vxReceived[ 1 ]).toBe( vx[ 1 ]);
  expect( vxReceived[ 2 ]).toBe( aOptions );
});
