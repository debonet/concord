"use strict";

const { AsyncLocalStorage } = require( "async_hooks" );

const sKeyHits = "__concordCoverageHits";
const sKeyRecord = "__concordCoverageRecord";
const sKeyWrap = "__concordCoverageWrapTest";
const aStorage = new AsyncLocalStorage();
const aHits = new Map();
const aLineForCallback = new WeakMap();

const faCurrentTestCallsite = () => aStorage.getStore() || null;
const fnCurrentTestLine = () => faCurrentTestCallsite()?.nLine ?? null;
const fsCallsiteKey = ( aCallsite ) => (
  aCallsite.nLine + ":" + aCallsite.nColumn
);

const fRecord = ( sPath, nStatement ) => {
  const aCallsite = faCurrentTestCallsite();
  if( aCallsite === null ){ return;}
  const aForPath = aHits.get( sPath ) || new Map();
  const sKey = fsCallsiteKey( aCallsite );
  const aForCallsite = aForPath.get( sKey ) || {
    aCallsite,
    aHit: new Map()
  };
  aForCallsite.aHit.set(
    nStatement, ( aForCallsite.aHit.get( nStatement ) || 0 ) + 1
  );
  aForPath.set( sKey, aForCallsite );
  aHits.set( sPath, aForPath );
};

const faSnapshot = () => new Map( Array.from( aHits.entries()).map(( t ) => [
  t[ 0 ], new Map( Array.from( t[ 1 ].entries()).map(([ sKey, aEntry ]) => [
    sKey, { aCallsite: { ...aEntry.aCallsite }, aHit: new Map( aEntry.aHit )}
  ]))
]));

// @implements s-446dq0
// @tested-by #ut-63av0e
// #im-798aa303
const faRaisedForCallsite = ( aBefore, aCallsite ) => Object.fromEntries(
  Array.from( aHits.entries()).flatMap(([ sPath, aForCallsite ]) => {
    const sKey = fsCallsiteKey( aCallsite );
    const aNow = aForCallsite.get( sKey )?.aHit;
    if( aNow === undefined ){ return [];}
    const aOld = aBefore.get( sPath )?.get( sKey )?.aHit || new Map();
    const vnRaised = [];
    aNow.forEach(( cNow, nStatement ) => {
      const cRaised = cNow - ( aOld.get( nStatement ) || 0 );
      if( cRaised > 0 ){ vnRaised.push( nStatement, cRaised );}
    });
    return vnRaised.length === 0 ? [] : [[ sPath, vnRaised ]];
  })
);

const faHitsForCallsite = ( aCallsite ) => Object.fromEntries(
  Array.from( aHits.entries()).flatMap(([ sPath, aForCallsite ]) => {
    const aNow = aForCallsite.get( fsCallsiteKey( aCallsite ))?.aHit;
    if( aNow === undefined ){ return [];}
    const vnHit = [];
    aNow.forEach(( cHit, nStatement ) => {
      if( cHit > 0 ){ vnHit.push( nStatement, cHit );}
    });
    return vnHit.length === 0 ? [] : [[ sPath, vnHit ]];
  })
);

const faCallsiteForStack = ( sStack, sPathTest, fPositionFrames ) => (
  fPositionFrames( sStack, sPathTest )[ 0 ] || null
);

const fWrapCallback = ( fCallback, aCallsite ) => function( ...vx ){
  return aStorage.run( aCallsite, () => fCallback.apply( this, vx ));
};

const fWrappedCallback = ( fCallback, aCallsite ) => {
  const fWrapped = fWrapCallback( fCallback, aCallsite );
  aLineForCallback.set( fWrapped, aCallsite );
  return fWrapped;
};

const faSourcePositionForCallback = ( fCallback ) => (
  typeof fCallback === "function" && aLineForCallback.has( fCallback )
    ? aLineForCallback.get( fCallback )
    : null
);

const fnSourceLineForCallback = ( fCallback ) => (
  faSourcePositionForCallback( fCallback )?.nLine ?? null
);

const fWrapTestApi = ( fOriginal, fPathTest, fPositionFrames ) => new Proxy(
  fOriginal,
  {
    apply( fTarget, xThis, vxArg ){
      const xError = new Error();
      const sPathTest = fPathTest();
      const aCallsite = faCallsiteForStack(
        xError.stack, sPathTest, fPositionFrames
      );
      const vx = vxArg.slice();
      const nCallback = vx.length - 1;
      if( aCallsite !== null && typeof vx[ nCallback ] === "function" ){
        vx[ nCallback ] = fWrappedCallback( vx[ nCallback ], aCallsite );
      }
      const xResult = Reflect.apply( fTarget, xThis, vx );
      return typeof xResult === "function"
        ? fWrapTestApi( xResult, fPathTest, fPositionFrames )
        : xResult;
    },
    get( fTarget, sName, xReceiver ){
      const xValue = Reflect.get( fTarget, sName, xReceiver );
      return typeof xValue === "function"
        ? fWrapTestApi( xValue, fPathTest, fPositionFrames )
        : xValue;
    }
  }
);

const fInstall = ( xGlobal, sPathTest, fPositionFrames ) => {
  xGlobal[ sKeyRecord ] = fRecord;
  xGlobal[ sKeyHits ] = {
    faSnapshot,
    faRaisedForCallsite,
    faHitsForCallsite
  };
  xGlobal.__concordCoverageCurrentLine = fnCurrentTestLine;
  xGlobal[ sKeyWrap ] = ( fCallback, aCallsite ) => (
    fWrappedCallback( fCallback, aCallsite )
  );
  xGlobal.__concordCoverageCurrentCallsite = faCurrentTestCallsite;
  [ "test", "it" ].forEach(( sName ) => {
    if( typeof xGlobal[ sName ] === "function" ){
      xGlobal[ sName ] = fWrapTestApi(
      xGlobal[ sName ], () => xGlobal.expect.getState().testPath,
        fPositionFrames
      );
    }
  });
};

module.exports = {
  sKeyHits,
  sKeyRecord,
  sKeyWrap,
  faCurrentTestCallsite,
  fnCurrentTestLine,
  fRecord,
  faSnapshot,
  faRaisedForCallsite,
  faHitsForCallsite,
  fWrappedCallback,
  faSourcePositionForCallback,
  fnSourceLineForCallback,
  fInstall
};
