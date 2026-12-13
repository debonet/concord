"use strict";

const {
  fInstall, sKeyHits, sKeyRecord, faCurrentTestCallsite
} = require( "../scripts/spec-coverage-context.js" );

// @proves s-446dq0
/* {#ut-63av0e} */ test( "test callbacks retain separate source attribution while concurrent", async () => {
  const aCallsiteBefore = faCurrentTestCallsite();
  const vaCallbacks = [];
  const fRegister = ( sName, fCallback ) => {
    vaCallbacks.push({ sName, fCallback });
  };
  fRegister.concurrent = fRegister;
  const xGlobal = {
    test: fRegister,
    it: fRegister,
    expect: { getState: () => ({ testPath: "test/example.test.js" }) }
  };
  let nPosition = 0;
  fInstall( xGlobal, "test/example.test.js", () => ([{
    nLine: 10 + nPosition++, nColumn: 1
  }]) );

  xGlobal.test.concurrent( "first", async () => {
    xGlobal[ sKeyRecord ]( "src/example.js", 0 );
    await new Promise(( fResolve ) => setTimeout( fResolve, 5 ));
    xGlobal[ sKeyRecord ]( "src/example.js", 0 );
  });
  xGlobal.it( "second", async () => {
    xGlobal[ sKeyRecord ]( "src/example.js", 0 );
    await new Promise(( fResolve ) => setTimeout( fResolve, 1 ));
    xGlobal[ sKeyRecord ]( "src/example.js", 0 );
  });

  expect( vaCallbacks ).toHaveLength( 2 );
  await Promise.all( vaCallbacks.map(( aEntry ) => aEntry.fCallback()) );

  expect( xGlobal[ sKeyHits ].faHitsForCallsite({
    nLine: 10, nColumn: 1
  })).toEqual({ "src/example.js": [ 0, 2 ]});
  expect( xGlobal[ sKeyHits ].faHitsForCallsite({
    nLine: 11, nColumn: 1
  })).toEqual({ "src/example.js": [ 0, 2 ]});
  expect( faCurrentTestCallsite()).toBe( aCallsiteBefore );
});
