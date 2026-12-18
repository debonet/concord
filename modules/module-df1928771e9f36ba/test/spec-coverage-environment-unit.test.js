"use strict";

const CoverageEnvironment = require( "../scripts/spec-coverage-environment.js" );

// @proves s-bfp0se
/* {#ut-6xl3nm} */ test( "wrapped test environment receives each event and state", async () => {
  const xPrototype = Object.getPrototypeOf( CoverageEnvironment.prototype );
  const fOriginal = xPrototype.handleTestEvent;
  const aCalls = [];
  xPrototype.handleTestEvent = async function( aEvent, aState ){
    aCalls.push([ "wrapped", aEvent, aState ]);
  };
  const aEvent = { name: "test_start" };
  const aState = { currentTestName: "example" };
  const aGlobal = {
    __concordCoverageWindowEvent: ( aReceived ) => (
      aCalls.push([ "concord", aReceived ])
    )
  };
  const aEnvironment = Object.create( CoverageEnvironment.prototype );
  aEnvironment.watch = null;
  aEnvironment.global = aGlobal;
  try{
    await aEnvironment.handleTestEvent( aEvent, aState );
  }
  finally{
    if( fOriginal === undefined ){
      delete xPrototype.handleTestEvent;
    }
    else{
      xPrototype.handleTestEvent = fOriginal;
    }
  }
  expect( aCalls ).toEqual([
    [ "concord", aEvent ],
    [ "wrapped", aEvent, aState ]
  ]);
});
