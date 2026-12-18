"use strict";

const fs = require( "fs" );
const {
  sKeyTest,
  favzSnapshot,
  favzRaised,
  fvaSourcePositionFrameForStack,
  fsPathWindow
} = require( "./spec-coverage-window.js" );
const {
  sKeyHits,
  faSourcePositionForCallback
} = require( "./spec-coverage-context.js" );

const fxStateCircus = () => {
  const xSymbol = Object.getOwnPropertySymbols( globalThis ).find(( x ) => (
    x.description === "JEST_STATE_SYMBOL"
  ));
  return xSymbol === undefined ? null : globalThis[ xSymbol ];
};

const { fbHasUnattributedSourceDelta } = require(
  "./spec-coverage-unattributed-source.js"
);

// @implements s-446dq0
// @tested-by #ut-kt7ahk
// #im-ac960ff0
class TestWindows {
  sDirRun;
  avzBefore = {};
  vaTest = [];
  sPathTest = null;
  aConcurrent = new Map();
  bEventDriven = false;

  fOpen(){
    this.sPathTest = expect.getState().testPath;
    this.avzBefore = favzSnapshot( globalThis.__coverage__ );
  }

  fClose( aTestEvent = null ){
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
    const avzHits = globalThis[ sKeyHits ] && aPosition !== null
      ? globalThis[ sKeyHits ].faHitsForCallsite( aPosition )
      : null;
    this.vaTest.push( this.faTestRecord({
      sName: expect.getState().currentTestName || "",
      nKey: globalThis[ Symbol.for( sKeyTest )] ?? null,
      vnLineFrame: vaSourcePositionFrame.map(( aFrame ) => aFrame.nLine ),
      nSourceLine,
      nSourceColumn,
      bAttributionIncomplete: aPosition !== null
        && Object.keys( avzHits || {}).length === 0
        && fbHasUnattributedSourceDelta( avzWindowRaised ),
      avzRaised: aPosition !== null
        ? avzHits || {}
        : avzWindowRaised
    }));
  }

  faTestRecord( aTestRecord ){
    return aTestRecord;
  }

  fEvent( aEvent ){
    this.bEventDriven = true;
    if( !aEvent.test ){ return;}
    if( aEvent.test.concurrent ){
      if( aEvent.name === "test_start" ){
        this.sPathTest = expect.getState().testPath;
        this.aConcurrent.set( aEvent.test, {
          avzBefore: favzSnapshot( globalThis.__coverage__ ),
          aHitsBefore: globalThis[ sKeyHits ]?.faSnapshot() || new Map()
        });
        return;
      }
      if( aEvent.name !== "test_done"
        || !this.aConcurrent.has( aEvent.test ) ){
        return;
      }
      const aBefore = this.aConcurrent.get( aEvent.test );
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
      const avzWindowRaised = favzRaised(
        aBefore.avzBefore, favzSnapshot( globalThis.__coverage__ )
      );
      const avzHits = globalThis[ sKeyHits ] && aPosition !== null
        ? globalThis[ sKeyHits ].faHitsForCallsite( aPosition )
        : null;
      this.vaTest.push({
        sName: aEvent.test.name || "",
        nKey: null,
        vnLineFrame: vaSourcePositionFrame.map(( aFrame ) => aFrame.nLine ),
        nSourceLine,
        nSourceColumn,
        bAttributionIncomplete: aPosition !== null
          && Object.keys( avzHits || {}).length === 0
          && fbHasUnattributedSourceDelta( avzWindowRaised ),
        avzRaised: aPosition !== null
          ? avzHits || {}
          : avzWindowRaised
      });
      return;
    }
    if( aEvent.name === "test_fn_start" ){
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
