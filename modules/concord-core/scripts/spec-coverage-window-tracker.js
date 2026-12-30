"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  sKeyTest,
  favzSnapshot,
  favzRaised,
  fvaSourcePositionFrameForStack,
  fsPathWindow
} = require( "./spec-coverage-window.js" );
const {
  sKeyHits,
  faSourcePositionForCallback,
  fWrappedCallback
} = require( "./spec-coverage-context.js" );

const fxStateCircus = () => {
  const xSymbol = Object.getOwnPropertySymbols( globalThis ).find(( x ) => (
    x.description === "JEST_STATE_SYMBOL"
  ));
  return xSymbol === undefined ? null : globalThis[ xSymbol ];
};

// @implements s-446dq0
// @implements s-nv4vru
// @implements s-h6r2q8
// @implements s-j7p4xk
// @tested-by #ut-kt7ahk
// @tested-by #ut-cyaawn
// @tested-by #ut-r75pvl
// #im-ac960ff0
class TestWindows {
  sDirRun;
  avzBefore = {};
  vaTest = [];
  sPathTest = null;
  aConcurrent = new Map();
  bEventDriven = false;
  asDynamicSource = new Set();
  vaDynamicFlush = [];

  fOpen(){
    this.sPathTest = expect.getState().testPath;
    this.avzBefore = favzSnapshot( globalThis.__coverage__ );
    this.asDynamicSource.clear();
    this.vaDynamicFlush = [];
  }

  fRegisterDynamicSource( sPath, fFlush = null ){
    if( typeof sPath === "string" && sPath !== "" ){
      this.asDynamicSource.add( path.resolve( sPath ));
      if( typeof fFlush === "function" ){
        this.vaDynamicFlush.push( fFlush );
      }
    }
  }

  fClose( aTestEvent = null ){
    this.vaDynamicFlush.splice( 0 ).forEach(( fFlush ) => fFlush());
    const aState = fxStateCircus();
    const aTest = aTestEvent
      || ( aState === null ? null : aState.currentlyRunningTest );
    const vaSourcePositionFrame = aTest === null || !aTest.asyncError
      ? []
      : fvaSourcePositionFrameForStack(
        aTest.asyncError.stack, this.sPathTest
      );
    const aPosition = aTest === null
      ? null
      : (
        faSourcePositionForCallback( aTest.fn )
        ?? vaSourcePositionFrame[ 0 ]
        ?? null
      );
    const nSourceLine = aPosition?.nLine ?? null;
    const nSourceColumn = aPosition?.nColumn ?? null;
    const avzWindowRaised = favzRaised(
      this.avzBefore, favzSnapshot( globalThis.__coverage__ )
    );
    const avzHits = globalThis[ sKeyHits ]
      && aPosition !== null
      && typeof globalThis[ sKeyHits ].faHitsForCallsite === "function"
      ? globalThis[ sKeyHits ].faHitsForCallsite( aPosition )
      : {};
    const avzDynamicWindow = Object.fromEntries(
      Object.entries( avzWindowRaised ).filter(([ sPath ]) => (
        this.asDynamicSource.has( path.resolve( sPath ))
      ))
    );
    this.vaTest.push( this.faTestRecord({
      sName: expect.getState().currentTestName || "",
      nKey: globalThis[ Symbol.for( sKeyTest )] ?? null,
      vnLineFrame: vaSourcePositionFrame.map(( aFrame ) => aFrame.nLine ),
      nSourceLine,
      nSourceColumn,
      bAttributionIncomplete: false,
      avzRaised: { ...avzDynamicWindow, ...avzHits }
    }));
  }

  faTestRecord( aTestRecord ){
    return aTestRecord;
  }

  fEvent( aEvent ){
    this.bEventDriven = true;
    if( !aEvent.test ){ return;}
    if( aEvent.name === "test_start"
      && typeof aEvent.test.fn === "function" ){
      const aPosition = faSourcePositionForCallback( aEvent.test.fn )
        ?? fvaSourcePositionFrameForStack(
          aEvent.test.asyncError?.stack,
          expect.getState().testPath
        )[ 0 ];
      if( aPosition !== undefined
        && faSourcePositionForCallback( aEvent.test.fn ) === null ){
        aEvent.test.fn = fWrappedCallback( aEvent.test.fn, aPosition );
      }
      if( aEvent.test.concurrent ){
        this.sPathTest = expect.getState().testPath;
        this.aConcurrent.set( aEvent.test, true );
        return;
      }
    }
    if( aEvent.test.concurrent ){
      if( aEvent.name !== "test_done"
        || !this.aConcurrent.has( aEvent.test ) ){
        return;
      }
      this.aConcurrent.delete( aEvent.test );
      const vaSourcePositionFrame = aEvent.test.asyncError
        ? fvaSourcePositionFrameForStack(
          aEvent.test.asyncError.stack, this.sPathTest
        )
        : [];
      const aPosition = faSourcePositionForCallback( aEvent.test.fn )
        ?? vaSourcePositionFrame[ 0 ]
        ?? null;
      const nSourceLine = aPosition?.nLine ?? null;
      const nSourceColumn = aPosition?.nColumn ?? null;
      const avzHits = globalThis[ sKeyHits ]
        && aPosition !== null
        && typeof globalThis[ sKeyHits ].faHitsForCallsite === "function"
        ? globalThis[ sKeyHits ].faHitsForCallsite( aPosition )
        : {};
      this.vaTest.push({
        sName: aEvent.test.name || "",
        nKey: null,
        vnLineFrame: vaSourcePositionFrame.map(( aFrame ) => aFrame.nLine ),
        nSourceLine,
        nSourceColumn,
        bAttributionIncomplete: false,
        avzRaised: avzHits
      });
      return;
    }
    if( aEvent.name === "test_fn_start" ){
      const aPosition = faSourcePositionForCallback( aEvent.test.fn )
        ?? fvaSourcePositionFrameForStack(
          aEvent.test.asyncError?.stack, expect.getState().testPath
        )[ 0 ];
      if( aPosition !== undefined
        && faSourcePositionForCallback( aEvent.test.fn ) === null ){
        aEvent.test.fn = fWrappedCallback( aEvent.test.fn, aPosition );
      }
      this.fOpen();
    }
    else if( aEvent.name === "test_fn_success"
      || aEvent.name === "test_fn_failure" ){
      this.fClose( aEvent.test );
    }
  }

  fWrite(){
    const sPathTest = this.sPathTest || expect.getState().testPath;
    fs.writeFileSync(
      fsPathWindow( this.sDirRun, sPathTest ),
      JSON.stringify({ vaTest: this.vaTest })
    );
  }
}

module.exports = { TestWindows };
