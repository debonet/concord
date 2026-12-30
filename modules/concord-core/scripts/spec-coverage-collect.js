"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  sEnvRun,
  fsSha1,
  fvzCount,
  favzSnapshot,
  favzRaised,
  fvnLineFrameForStack,
  fsPathWindow
} = require( "./spec-coverage-window.js" );
const aSourceScope = require( "./spec-coverage-source-scope.js" );
const aSourceMap = require( "./spec-coverage-source-map.js" );

const sFileSummary = "summary.json";
const nUnitFile = -1;
const vsKindUnmeasured = [ "bash", "env", "node", "bundle" ];
const {
  fsPosix,
  fsPathRel,
  fbBashSourcePath,
  fbNodeSourcePath,
  fbPathInScope,
  fvsDirSourceForRoot,
  fbInRootScope,
  fbPathInRoot,
  fbPathBuilt
} = aSourceScope;
const {
  vsParserPlugin,
  fxMapForSource,
  fsKeyMapFile,
  fvaPosStmtForSource,
  fsKeyForPos,
  fvnLineStart,
  SourceIndex,
  fvtPlaceForStmt,
  ftPlaceMapped
} = aSourceMap;

const fvnUnitCanonical = ( asnUnit, cTest ) => (
  asnUnit.has( nUnitFile ) || ( cTest > 1 && asnUnit.size === cTest )
    ? [ nUnitFile ]
    : Array.from( asnUnit ).sort(( nA, nB ) => nA - nB )
);

const fnKindOrder = ( aEntry ) => vsKindUnmeasured.indexOf( aEntry.sKind );

const fnCompareUnmeasured = ( aA, aB ) => (
  fnKindOrder( aA ) - fnKindOrder( aB ) || aA.sText.localeCompare( aB.sText )
);

class LineUnits {
  constructor(){
    this.aasnForPath = new Map();
    this.aaUnmeasuredForKey = new Map();
  }

  fAdd( sPath, nLine, vnUnit ){
    const aasn = this.aasnForPath.get( sPath ) || new Map();
    const asn = aasn.get( nLine ) || new Set();
    vnUnit.forEach(( nUnit ) => asn.add( nUnit ));
    aasn.set( nLine, asn );
    this.aasnForPath.set( sPath, aasn );
  }

  fAddPlaced( vtPlace, vvnUnit ){
    vtPlace.forEach(( tPlace, n ) => {
      if( tPlace !== null ){
        this.fAdd( tPlace[ 0 ], tPlace[ 1 ], vvnUnit[ n ]);
      }
    });
  }

// @implements s-ddknwk
// #im-acf322f3
// @tested-by #it-5pmxn9
// @tested-by #it-nr36gz
// @tested-by #it-7gfxt9
// @tested-by #it-atthtx
// @tested-by #it-3iqwvs
// @tested-by #ut-j9lbjy
  fAddUnmeasured( sKind, sText, vnUnit ){
    const sKey = sKind + "\0" + sText;
    const aEntry = this.aaUnmeasuredForKey.get( sKey )
      || { sKind, sText, asnUnit: new Set() };
    vnUnit.forEach(( nUnit ) => aEntry.asnUnit.add( nUnit ));
    this.aaUnmeasuredForKey.set( sKey, aEntry );
  }

// @implements s-ddknwk
// #im-45a1c3dc
// @tested-by #ut-pl4vu2
  fAddRecord( aRecord ){
    Object.entries( aRecord.aFile ).forEach(([ sPath, aFile ]) => {
      aFile.vnLine.forEach(( nLine ) => this.fAdd( sPath, nLine, []));
      Object.entries( aFile.avnUnitForLine ).forEach(([ sLine, vnUnit ]) => (
        this.fAdd( sPath, Number( sLine ), vnUnit )
      ));
    });
    ( aRecord.vaUnmeasured || []).forEach(( aEntry ) => (
      this.fAddUnmeasured( aEntry.sKind, aEntry.sText, aEntry.vnUnit )
    ));
  }

  faFile( cTest ){
    return Object.fromEntries( Array.from( this.aasnForPath.entries())
      .map(([ sPath, aasn ]) => {
        const vnLine = Array.from( aasn.keys()).sort(( nA, nB ) => nA - nB );
        return [ sPath, {
          vnLine,
          avnUnitForLine: Object.fromEntries( vnLine
            .filter(( nLine ) => aasn.get( nLine ).size > 0 )
            .map(( nLine ) => [
              nLine, fvnUnitCanonical( aasn.get( nLine ), cTest )
            ])
          )
        }];
      })
    );
  }

// @implements s-ddknwk
// #im-891ea857
// @tested-by #ut-kz9qsz
  fvaUnmeasured( cTest ){
    return Array.from( this.aaUnmeasuredForKey.values())
      .map(( aEntry ) => ({
        sKind: aEntry.sKind,
        sText: aEntry.sText,
        vnUnit: fvnUnitCanonical( aEntry.asnUnit, cTest )
      }))
      .sort( fnCompareUnmeasured );
  }
}

// @implements s-2c5too
// #im-9408faa1
// @tested-by #ut-4goth2
const fPlaceRun = ( units, aRun ) => {
  units.fAddPlaced( fvtPlaceForStmt( aRun ), aRun.vvnUnit );
  const sPathRelRun = fsPathRel( aRun.sDirRoot, aRun.sPathAbs );
  const vnUnit = aRun.vvnUnit.flat();
  if(
    !aRun.xMap
    && !fbInRootScope( aRun.sDirRoot, sPathRelRun )
    && fbPathBuilt( sPathRelRun )
    && vnUnit.length > 0
  ){
    units.fAddUnmeasured( "bundle", sPathRelRun, vnUnit );
  }
};

// @implements s-446dq0
// @implements s-tinzvo
// #im-e4d00055
// @tested-by #ut-dq6k4z
const fvvnUnitForStmt = ( vzTotal, vavzTest ) => vzTotal.map(( zTotal, n ) => {
  const vnUnit = [];
  let zInside = 0;
  vavzTest.forEach(( avz, nTest ) => {
    if( avz.has( n )){
      vnUnit.push( nTest );
      zInside += avz.get( n );
  }});
  return zTotal > zInside ? vnUnit.concat( nUnitFile ) : vnUnit;
});

const faHitForRaised = ( vz ) => {
  const azHit = new Map();
  for( let n = 0; n < vz.length; n += 2 ){ azHit.set( vz[ n ], vz[ n + 1 ]);}
  return azHit;
};

// @implements s-wnf4e0
// #im-78bf7e12
// @tested-by #ut-0agtx6
// @tested-by #it-xq4lle
const favzMergeRaised = (...avz) => {
  const aaCount = new Map();
  avz.forEach(( az ) => Object.entries( az || {}).forEach(([ sPath, vz ]) => {
    const aCount = aaCount.get( sPath ) || new Map();
    for( let n = 0; n < vz.length; n += 2 ){
      const nStatement = vz[ n ];
      aCount.set( nStatement, ( aCount.get( nStatement ) || 0 )
        + vz[ n + 1 ]);
    }
    aaCount.set( sPath, aCount );
  }));
  return Object.fromEntries( Array.from( aaCount.entries())
    .map(([ sPath, aCount ]) => [ sPath, Array.from( aCount.entries())
      .sort(([ nA ], [ nB ]) => nA - nB).flat() ])
    .filter(([, vz]) => vz.length > 0 )
  );
};

// @implements s-446dq0
// @implements s-tinzvo
// @implements s-hs8u5y
// #im-5da3fd97
// @tested-by #it-lj2q22
// @tested-by #ut-0z0c3x
const fvvnUnitForCoverage = ( aFileCov, vazTest, bWindow ) => {
  const vzTotal = fvzCount( aFileCov );
  return bWindow
    ? fvvnUnitForStmt( vzTotal, vazTest )
    : vzTotal.map(( z ) => z > 0 ? [ nUnitFile ] : []);
};

// @implements s-exgipl
// @implements s-ficxlp
// @implements s-446dq0
// @implements s-tinzvo
// #im-d4316bf3
// @tested-by #it-tue43h
// @tested-by #it-lj2q22
// @tested-by #ut-b4n8kb
const faRecordForResult = ({
  sDirRoot, sSuite, sPathTest, aCoverage, aWindow, index
}) => {
  const bWindow = aWindow !== null;
  const vaTest = [];
  const asnCallsiteUnit = new Map();
  if( bWindow ){
    aWindow.vaTest.forEach(( aTest ) => {
      const sCallsite = Number.isInteger( aTest.nSourceLine )
        && Number.isInteger( aTest.nSourceColumn )
        ? aTest.nSourceLine + ":" + aTest.nSourceColumn
        : null;
      const nUnit = sCallsite === null
        ? undefined : asnCallsiteUnit.get( sCallsite );
      if( nUnit === undefined ){
        if( sCallsite !== null ){
          asnCallsiteUnit.set( sCallsite, vaTest.length );
        }
        vaTest.push( aTest );
      }
      else{
        const aPrior = vaTest[ nUnit ];
        vaTest[ nUnit ] = {
          ...aTest,
          avzRaised: favzMergeRaised( aPrior.avzRaised, aTest.avzRaised ),
          bAttributionIncomplete: aPrior.bAttributionIncomplete === true
            || aTest.bAttributionIncomplete === true
        };
      }
    });
  }
  const units = new LineUnits();
  Object.entries( aCoverage || {}).forEach(([ sPathAbs, aFileCov ]) => {
    const vazTest = vaTest.map(( aTest ) => (
      faHitForRaised( aTest.avzRaised[ sPathAbs ] || [])
    ));
    fPlaceRun( units, {
      sDirRoot,
      sPathAbs,
      vaPos: Object.values( aFileCov.statementMap ).map(( aLoc ) => (
        aLoc.start
      )),
      xMap: aFileCov.inputSourceMap || null,
      index: index || null,
      vvnUnit: fvvnUnitForCoverage( aFileCov, vazTest, bWindow )
    });
  });
  return {
    sSuite,
    sPathTest: fsPathRel( sDirRoot, sPathTest ),
    bWindow,
    vaTest: vaTest.map(( aTest ) => ({
      sName: aTest.sName,
      nKey: aTest.nKey === undefined ? null : aTest.nKey,
      nSourceLine: aTest.nSourceLine ?? null,
      nSourceColumn: aTest.nSourceColumn ?? null,
      bAttributionIncomplete: aTest.bAttributionIncomplete === true,
      vnLineFrame: aTest.vnLineFrame
    })),
    aFile: units.faFile( vaTest.length ),
    vaUnmeasured: units.fvaUnmeasured( vaTest.length )
  };
};

const fsPathRecord = ( sDirRun, sPathTest ) => path.join(
  sDirRun, "rec-" + fsSha1( sPathTest ) + ".json"
);

const fxJsonRead = ( sPath ) => (
  fs.existsSync( sPath ) ? JSON.parse( fs.readFileSync( sPath, "utf8" )) : null
);

const fvsTestFailed = ( aResults ) => ( aResults.testResults || [])
  .flatMap(( aResult ) => ( aResult.testResults || [])
    .filter(( aAssertion ) => aAssertion.status === "failed" )
    .map(( aAssertion ) => aAssertion.fullName )
  )
  .sort();

const fvaTestFailure = ( aResults ) => ( aResults.testResults || [])
  .flatMap(( aResult ) => ( aResult.testResults || [])
    .filter(( aAssertion ) => aAssertion.status === "failed" )
    .map(( aAssertion ) => ({
      sPathTest: aResult.testFilePath,
      sName: aAssertion.fullName || aAssertion.title || "unnamed test",
      vsMessage: Array.isArray( aAssertion.failureMessages )
        ? aAssertion.failureMessages
        : []
    }))
  );

// @implements s-9prjr2
// @implements s-vc6f91
// @tested-by #ut-8p2w6k
// #im-9f21c7ab
const fsSuiteErrorText = ( xError ) => {
  if( typeof xError === "string" ){ return xError; }
  if( typeof xError?.stack === "string" && xError.stack ){ return xError.stack; }
  if( typeof xError?.message === "string" && xError.message ){ return xError.message; }
  try{ return JSON.stringify( xError ); }
  catch{ return String( xError?.name || "test suite error" ); }
};

const faSummaryForResults = ( aResults ) => ({
  cPassed: aResults.numPassedTests,
  cFailed: aResults.numFailedTests,
  cSkipped: aResults.numPendingTests + ( aResults.numTodoTests || 0 ),
  cSuiteRuntimeError: aResults.numRuntimeErrorTestSuites,
  bInterrupted: Boolean( aResults.wasInterrupted ),
  vsPathSuiteError: ( aResults.testResults || [])
    .filter(( aResult ) => (
      aResult.testExecError !== undefined && aResult.testExecError !== null
    ))
    .map(( aResult ) => aResult.testFilePath ),
  vsSuiteError: ( aResults.testResults || [])
    .filter(( aResult ) => (
      aResult.testExecError !== undefined && aResult.testExecError !== null
    ))
    .map(( aResult ) => fsSuiteErrorText( aResult.testExecError )),
  vsTestFailed: fvsTestFailed( aResults ),
  vaTestFailure: fvaTestFailure( aResults )
});

module.exports = {
  sEnvRun,
  sFileSummary,
  nUnitFile,
  fnCompareUnmeasured,
  vsParserPlugin,
  fsPosix,
  fsPathRel,
  fsSha1,
  fvvnUnitForStmt,
  fvvnUnitForCoverage,
  fbPathInScope,
  fbBashSourcePath,
  fbNodeSourcePath,
  fvsDirSourceForRoot,
  fbInRootScope,
  fbPathInRoot,
  fbPathBuilt,
  fxMapForSource,
  fsKeyMapFile,
  fvaPosStmtForSource,
  fvtPlaceForStmt,
  fsKeyForPos,
  ftPlaceMapped,
  SourceIndex,
  LineUnits,
  fPlaceRun,
  favzSnapshot,
  favzRaised,
  fvnLineFrameForStack,
  faRecordForResult,
  fsPathWindow,
  fsPathRecord,
  fxJsonRead,
  faSummaryForResults
};
