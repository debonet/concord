"use strict";

const { fnLineAt, fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const { faRoots, fasIdProved } = require( "../../project-index/scripts/specification-roots.js" );
const { fvsTermForText } = require( "../../query/scripts/query-term-analysis.js" );
const {
  fsSha1, fxJsonRead
} = require( "./spec-coverage-collect.js" );
const { fsPathMeasurement } = require( "./spec-coverage-measure.js" );
const { LoadGraph } = require( "./link-propose-load-graph.js" );
const {
  TermIndex
} = require( "./link-propose-source.js" );

const reLeadRelative = /^(?:\.\.?\/)+/;
const sReasonStale = "stale hash";

const fbObject = ( a ) => (
  a !== null && typeof a === "object" && !Array.isArray( a )
);

const fbUnitWell = ( a ) => (
  fbObject( a ) && typeof a.sPathTest === "string"
  && ( a.sName === null || typeof a.sName === "string" )
  && Array.isArray( a.vnLineFrame )
  && a.vnLineFrame.every(( n ) => Number.isSafeInteger( n ) && n > 0 )
);

const fbRegionWell = ( a, cUnit ) => (
  fbObject( a ) && typeof a.sPath === "string"
  && Number.isSafeInteger( a.nFirst ) && a.nFirst > 0
  && Number.isSafeInteger( a.nLast ) && a.nLast >= a.nFirst
  && Array.isArray( a.vnUnit )
  && a.vnUnit.every(( n ) => Number.isSafeInteger( n )
    && n >= 0 && n < cUnit )
);

const fbFilesWell = ( aFile ) => fbObject( aFile )
  && Object.values( aFile ).every(( aEntry ) => (
    fbObject( aEntry ) && typeof aEntry.sHash === "string"
  ));

const fbMeasurementWell = ( a ) => (
  fbObject( a ) && a.nSchema === 1 && Array.isArray( a.vaUnit )
  && a.vaUnit.every( fbUnitWell )
  && Array.isArray( a.vaRegion )
  && a.vaRegion.every(( aRegion ) => fbRegionWell(
    aRegion, a.vaUnit.length
  ))
  && fbFilesWell( a.aFile )
);

class CoverageReader {
  constructor( sDirRoot ){
    this.sDirRoot = sDirRoot;
  }

  // @implements s-i4ogyf
  // @implements s-5c73df
  // #im-003f77ef
  // @tested-by #it-gfjuhf
  // @tested-by #ut-yxi2r7
  faMeasurement(){
    try{
      const a = fxJsonRead( fsPathMeasurement( this.sDirRoot ));
      return fbMeasurementWell( a ) ? a : null;
    }
    catch( xErr ){ return null;}
  }
}

const fvaPlaceForTest = ( aTest, sText ) => {
  const vnLineStart = fvnLineStart( sText.split( "\n" ));
  return aTest.vaCall
    .filter(( aCall ) => aCall.sKind === "test" )
    .map(( aCall ) => ({
      aCall,
      nLineFirst: aCall.nLine + 1,
      nLineLast: fnLineAt( vnLineStart, Math.max( 0, aCall.nEnd - 1 )) + 1
    }));
};

const faCallInnermost = ( vaPlace, nLine ) => vaPlace
  .filter(( aPlace ) => (
    aPlace.nLineFirst <= nLine && nLine <= aPlace.nLineLast
  ))
  .reduce(( aBest, aPlace ) => (
    aBest === null || aPlace.aCall.nStart > aBest.aCall.nStart ? aPlace : aBest
  ), null );

const faCallForUnit = ( aUnit, vaPlace ) => {
  if( aUnit.sName === null || !Array.isArray( aUnit.vnLineFrame )){
    return null;
  }
  for( const nLine of aUnit.vnLineFrame.slice().reverse()){
    const aPlace = faCallInnermost( vaPlace, nLine );
    if( aPlace !== null ){ return aPlace.aCall;}
  }
  return null;
};

const fvvaCallForUnits = ( vaUnit, avaPlace ) => {
  const vaCallOwn = vaUnit.map(( aUnit ) => faCallForUnit(
    aUnit, avaPlace.get( aUnit.sPathTest ) || []
  ));
  const avaCallRan = new Map();
  vaUnit.forEach(( aUnit, n ) => {
    if( vaCallOwn[ n ] === null ){ return;}
    const vaCall = avaCallRan.get( aUnit.sPathTest ) || [];
    if( !vaCall.includes( vaCallOwn[ n ])){ vaCall.push( vaCallOwn[ n ]);}
    avaCallRan.set( aUnit.sPathTest, vaCall );
  });
  return vaUnit.map(( aUnit, n ) => {
    if( vaCallOwn[ n ] !== null ){ return [ vaCallOwn[ n ]];}
    return avaCallRan.get( aUnit.sPathTest )
      || ( avaPlace.get( aUnit.sPathTest ) || []).map(( a ) => a.aCall );
  });
};

const fasnUnitForPath = ( aMeasurement, fbFresh ) => {
  const aasnUnit = new Map();
  aMeasurement.vaRegion.forEach(( aRegion ) => {
    if( !Array.isArray( aRegion.vnUnit ) || aRegion.vnUnit.length === 0 ){
      return;
    }
    if( !fbFresh( aRegion.sPath )){ return;}
    const asn = aasnUnit.get( aRegion.sPath ) || new Set();
    aRegion.vnUnit.forEach(( nUnit ) => asn.add( nUnit ));
    aasnUnit.set( aRegion.sPath, asn );
  });
  return aasnUnit;
};

const fAddTo = ( aas, xKey, sValue ) => {
  if( !aas.has( xKey )){ aas.set( xKey, new Set());}
  aas.get( xKey ).add( sValue );
};

const fsCallKey = ( aCall, sPath = aCall.sPath ) => (
  typeof sPath === "string"
  && Number.isSafeInteger( aCall.nStart )
  && Number.isSafeInteger( aCall.nEnd )
    ? `${sPath}\0${aCall.nStart}\0${aCall.nEnd}`
    : null
);

const faExecution = ( aMeasurement, aModel, fsText, asPathImpl ) => {
  // @implements s-b1ftta
  // @implements s-i4ogyf
  // @implements s-aj3ymw
  // #im-e4a3c214
  // @tested-by #it-30f81o
  // @tested-by #it-78vx0o
  // @tested-by #it-lxe678
  // @tested-by #it-gfjuhf
  // @tested-by #ut-v1kisq
  const aExecution = { aasPathForCall: new Map(), aasPathForTest: new Map() };
  if( aMeasurement === null ){ return aExecution;}
  const avaPlace = new Map( aModel.vaTestParsed.map(( aTest ) => [
    aTest.sPath, fvaPlaceForTest( aTest, fsText( aTest.sPath ))
  ]));
  const vaUnit = aMeasurement.vaUnit;
  const vvaCall = fvvaCallForUnits( vaUnit, avaPlace );
  const fbFresh = ( sPath ) => (
    asPathImpl.has( sPath )
    && aMeasurement.aFile[ sPath ] !== undefined
    && fsSha1( fsText( sPath )) === aMeasurement.aFile[ sPath ].sHash
  );
  fasnUnitForPath( aMeasurement, fbFresh ).forEach(( asn, sPath ) => {
    asn.forEach(( nUnit ) => {
      const aUnit = vaUnit[ nUnit ];
      if( aUnit === undefined ){ return;}
      fAddTo( aExecution.aasPathForTest, aUnit.sPathTest, sPath );
      vvaCall[ nUnit ].forEach(( aCall ) => {
        const xKey = fsCallKey( aCall, aUnit.sPathTest ) || aCall;
        fAddTo( aExecution.aasPathForCall, xKey, sPath );
      });
    });
  });
  return aExecution;
};

// Map measured executable lines only to a uniquely identified, current test
// declaration. Candidate ranking deliberately keeps its file-level view;
// link writing uses this stricter relation so a path or load cannot become a
// test-unit link by inference.
const faTestUnitExecution = ( aMeasurement, aModel, fsText, asPathImpl ) => {
  const aExecution = {
    aMeasurement,
    aasLineForId: new Map(), aasProofForId: new Map()
  };
  if( aMeasurement === null ){ return aExecution;}
  const avaPlace = new Map( aModel.vaTestParsed.map(( aTest ) => [
    aTest.sPath, fvaPlaceForTest( aTest, fsText( aTest.sPath ))
  ]));
  const vaCallForUnit = aMeasurement.vaUnit.map(( aUnit ) => (
    aUnit.sName === null ? null : faCallForUnit(
      aUnit, avaPlace.get( aUnit.sPathTest ) || []
    )
  ));
  const acId = new Map();
  aModel.vaTestParsed.forEach(( aTest ) => aTest.vaCall
    .filter(( aCall ) => aCall.sKind === "test"
      && aCall.sTestKind === "unit" && aCall.sUnitId !== null )
    .forEach(( aCall ) => acId.set(
      aCall.sUnitId, ( acId.get( aCall.sUnitId ) || 0 ) + 1
    )));
  const fbFresh = ( sPath ) => (
    asPathImpl.has( sPath )
    && aMeasurement.aFile[ sPath ] !== undefined
    && fsSha1( fsText( sPath )) === aMeasurement.aFile[ sPath ].sHash
  );
  aMeasurement.vaRegion.forEach(( aRegion ) => {
    if( !fbFresh( aRegion.sPath )){ return;}
    aRegion.vnUnit.forEach(( nUnit ) => {
      const aCall = vaCallForUnit[ nUnit ];
      if( aCall === null || aCall === undefined
        || aCall.sTestKind !== "unit" || aCall.sUnitId === null
        || acId.get( aCall.sUnitId ) !== 1 || aCall.vaStmt.length === 0
      ){ return;}
      const aasPath = aExecution.aasLineForId.get( aCall.sUnitId ) || new Map();
      const asLine = aasPath.get( aRegion.sPath ) || new Set();
      for( let nLine = aRegion.nFirst; nLine <= aRegion.nLast; nLine++ ){
        asLine.add( nLine );
      }
      aasPath.set( aRegion.sPath, asLine );
      aExecution.aasLineForId.set( aCall.sUnitId, aasPath );
      aExecution.aasProofForId.set( aCall.sUnitId, new Set(
        aCall.vaStmt.map(( aStmt ) => aStmt.sId )
      ));
    });
  });
  return aExecution;
};

const fasTailUnique = ( vsPath ) => {
  const acPathForTail = new Map();
  const asPathForTail = new Map();
  vsPath.forEach(( sPath ) => {
    const vsPart = sPath.split( "/" );
    vsPart.forEach(( sPart, n ) => {
      const sTail = vsPart.slice( n ).join( "/" );
      acPathForTail.set( sTail, ( acPathForTail.get( sTail ) || 0 ) + 1 );
      asPathForTail.set( sTail, sPath );
    });
  });
  return new Map( Array.from( asPathForTail ).filter(([ sTail ]) => (
    acPathForTail.get( sTail ) === 1
  )));
};

class EvidenceReader {
  constructor({ aModel, graph, aExecution, aTestExecution, vsPathImpl }){
    this.aModel = aModel;
    this.graph = graph;
    this.aExecution = aExecution;
    this.aTestExecution = aTestExecution || {
      aMeasurement: null,
      aasLineForId: new Map(), aasProofForId: new Map()
    };
    this.vsPathImpl = vsPathImpl;
    this.asPathImpl = new Set( vsPathImpl );
    this.asPathTail = fasTailUnique( vsPathImpl );
    this.aasForKey = new Map();
  }

  fasMemo( sKey, fas ){
    if( !this.aasForKey.has( sKey )){ this.aasForKey.set( sKey, fas());}
    return this.aasForKey.get( sKey );
  }

  fasImpl( as ){
    return new Set( Array.from( as ).filter(( sPath ) => (
      this.asPathImpl.has( sPath )
    )));
  }

  // @implements s-epo23m
  // #im-cc43c88c
  // @tested-by #it-f9a362
  // @tested-by #ut-i9858f
  // @tested-by #ut-9d4mb9
  fsPathMentioned( sLiteral ){
    const sTail = sLiteral.replace( reLeadRelative, "" );
    if( this.asPathImpl.has( sTail )){ return sTail;}
    return this.asPathTail.get( sTail ) || null;
  }

  fasForTest( sKind, sPathTest ){
    return this.fasMemo( sKind + "\0" + sPathTest, () => {
      if( sKind === "loads" ){
        return this.fasImpl( this.graph.fasLoad( sPathTest ));
      }
      if( sKind === "reaches" ){
        return this.fasImpl( this.graph.fasReach( sPathTest ));
      }
      if( sKind === "executes" ){
        return this.aExecution.aasPathForTest.get( sPathTest ) || new Set();
      }
      return new Set( this.graph.faFacts( sPathTest ).vsLiteral
        .map(( sLiteral ) => this.fsPathMentioned( sLiteral ))
        .filter(( sPath ) => sPath !== null ));
    });
  }

  // @implements s-09fs47
  // @tested-by #ut-c0wdj3
  // #im-1edabe4a
  fcSpreadTest( sPathTest ){
    return new Set([ "loads", "reaches", "executes" ].flatMap(( sKind ) => (
      Array.from( this.fasForTest( sKind, sPathTest ))
    ))).size;
  }

  // @implements s-b1ftta
  // @tested-by #ut-r0e1do
  // #im-78441dd0
  fasExecCall( aCall ){
    const sKey = fsCallKey( aCall );
    return this.aExecution.aasPathForCall.get( sKey )
      || this.aExecution.aasPathForCall.get( aCall )
      || new Set();
  }
}

const aExports = {
  CoverageReader,
  LoadGraph,
  EvidenceReader,
  faExecution,
  faTestUnitExecution,
  fAddTo
};

Object.defineProperties( aExports, {
  Proposer: {
    enumerable: true,
    get: () => require( "./link-propose-ranking.js" ).Proposer
  },
  fzCompareCandidate: {
    enumerable: true,
    get: () => require( "./link-propose-ranking.js" ).fzCompareCandidate
  },
  fbPathSpaced: {
    enumerable: true,
    get: () => require( "./link-propose-ranking.js" ).fbPathSpaced
  }
});

module.exports = aExports;
