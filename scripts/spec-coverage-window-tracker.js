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

// @implements s-ztq1ar@d53bcb8
// @tested-by #t-r75pvl
// @tested-by #t-w5ux4k
const fbHasUnattributedSourceDelta = ( avzDelta ) => (
  Object.keys( avzDelta ).some(( sPath ) => {
    const sPathPosix = sPath.replace( /\\/g, "/" );
    const bCoverageRecorder = (
      /(?:^|\/)scripts\/spec-coverage-(?:context|setup|window(?:-tracker)?)\.js$/
        .test( sPathPosix )
    );
    const bTestTree = /(?:^|\/)(?:test|tests|__tests__)\//
      .test( sPathPosix );
    return !bCoverageRecorder && !bTestTree;
  })
);

// @implements s-yzz1r5@8c1f740
// @tested-by #t-0azpqq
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

  // @tested-by #t-rf4z9k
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

  // @tested-by #t-rf4z9k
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

  // @implements s-dokd3g@edd7c92
  // @tested-by #t-rcis2u
  fWrite(){
    const sPathTest = this.sPathTest || expect.getState().testPath;
    fs.writeFileSync(
      fsPathWindow( this.sDirRun, sPathTest ),
      JSON.stringify({ vaTest: this.vaTest })
    );
  }
}

module.exports = { TestWindows, fbHasUnattributedSourceDelta };
