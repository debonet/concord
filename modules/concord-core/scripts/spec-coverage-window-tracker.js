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
// @implements s-nv4vru
// @tested-by #ut-kt7ahk
// @tested-by #ut-cyaawn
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
    const avzHits = globalThis[ sKeyHits ] && aPosition !== null
      ? globalThis[ sKeyHits ].faHitsForCallsite( aPosition )
      : null;
    const avzDynamicWindow = Object.fromEntries(
      Object.entries( avzWindowRaised ).filter(([ sPath ]) => (
        this.asDynamicSource.has( path.resolve( sPath ))
      ))
    );
    const asAttributed = new Set([
      ...Object.keys( avzDynamicWindow ),
      ...Object.keys( avzHits || {})
    ]);
    const avzUnattributedSource = Object.fromEntries(
      Object.entries( avzWindowRaised ).filter(([ sPath ]) => (
        fbHasUnattributedSourceDelta({ [ sPath ]: [] })
          && !asAttributed.has( sPath )
      ))
    );
    this.vaTest.push( this.faTestRecord({
      sName: expect.getState().currentTestName || "",
      nKey: globalThis[ Symbol.for( sKeyTest )] ?? null,
      vnLineFrame: vaSourcePositionFrame.map(( aFrame ) => aFrame.nLine ),
      nSourceLine,
      nSourceColumn,
      bAttributionIncomplete: aPosition !== null
        && Object.keys( avzUnattributedSource ).length > 0,
      avzRaised: aPosition === null ? avzWindowRaised : {
        ...avzDynamicWindow,
        ...( avzHits || {})
      }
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
