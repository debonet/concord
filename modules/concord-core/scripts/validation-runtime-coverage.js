"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { SuiteRunner, faInputState } = require(
  "./spec-coverage-measure.js"
);
const { faIncrementalStateRead, fvsGitChanged, fsDigest } = require(
  "./incremental-test-state.js"
);
const { faMapForRoot } = require( "./spec-coverage-query-map.js" );
const { ReviewReader, faReview } = require( "./spec-coverage-map.js" );
const { fbHasFindings } = require( "./spec-coverage-query-report.js" );
const { faPlanIncremental, fcTestUnitsForFiles } = require(
  "./incremental-test-state.js"
);
const { fsDuration } = require( "./command-timing.js" );

const faRuntimeInputFiles = ( aState ) => Object.fromEntries(
  Object.entries( aState?.aFile || {}).filter(([, aFile ]) => (
    [ "source", "test", "config", "sidecar" ].includes( aFile.sKind )
  )).sort(([ a ], [ b ]) => a.localeCompare( b ))
);

const fsRuntimeContract = ( aState ) => JSON.stringify({
  ...( aState?.aContract || {} ),
  aFiles: faRuntimeInputFiles( aState ),
  sRelations: undefined,
  sModuleMap: undefined
});

// @implements s-vt8d2q
// @implements s-vt8d4s
// @implements s-vt8d5t
// @tested-by #ut-vcgat5
// #im-73308d4a
const faRefreshReport = ( sDirRoot, aSaved, aCurrent,
  faPlan = faPlanIncremental ) => {
  const aPlan = faPlan({
    sDirRoot, vsArg: [], aBaseline: aSaved, aCurrent
  });
  const vsAll = Object.keys( aCurrent.aTestUnits || {}).sort();
  if( !vsAll.length ){ return null; }
  const vsAffected = aPlan.bFull || !Array.isArray( aPlan.vsRunTestFile )
    ? vsAll : aPlan.vsRunTestFile.filter(( sPath ) => vsAll.includes( sPath ));
  const cTotalUnits = Object.values( aCurrent.aTestUnits || {})
    .reduce(( c, vaUnit ) => c + vaUnit.length, 0 );
  const cAffectedUnits = fcTestUnitsForFiles( aCurrent, vsAffected );
  const nPercent = Math.round( vsAffected.length / vsAll.length * 100 );
  const maDuration = new Map();
  for( const aRecord of aSaved.vaRecord || []){
    const aDuration = maDuration.get( aRecord.sPathTest ) || {
      nElapsedMs: 0, bUnknown: false
    };
    if( Number.isFinite( aRecord.nElapsedMs ) && aRecord.nElapsedMs >= 0 ){
      aDuration.nElapsedMs += aRecord.nElapsedMs;
    } else{ aDuration.bUnknown = true; }
    maDuration.set( aRecord.sPathTest, aDuration );
  }
  let nKnownElapsedMs = 0;
  let cUnknownDuration = 0;
  for( const sPath of vsAffected ){
    const aDuration = maDuration.get( sPath );
    if( aDuration && !aDuration.bUnknown ){
      nKnownElapsedMs += aDuration.nElapsedMs;
    } else{ cUnknownDuration++; }
  }
  const sDuration = cUnknownDuration === 0
    ? `Estimated time required: ${fsDuration( nKnownElapsedMs )}`
      + " (sum of prior completed test-file runs)."
    : `Known prior-duration subtotal: ${fsDuration( nKnownElapsedMs )}; `
      + `duration unavailable for ${cUnknownDuration} affected test file(s), `
      + "so the complete estimate is unavailable.";
  return "runtime coverage measurement is stale for current source, tests, "
    + "dependencies, configuration, environment, or runner; refresh required "
    + `for ${nPercent}% (${vsAffected.length}/${vsAll.length}) of test files; `
    + `affected test units ${cAffectedUnits}/${cTotalUnits}. ${sDuration} `
    + "Run concord spec-coverage";
};

// @implements s-9704c3
// @implements s-b8df05
// @implements s-r8c2mw
// @tested-by #ut-vcgat2
// @tested-by #ut-vcgat3
// @tested-by #ut-vcgat4
// @tested-by #ut-vcgate
// @tested-by #ut-n5p3vw
// @tested-by #ut-q5v8n2
// @tested-by #ut-k3m8w2
// #im-1b26b0f7
const fbExecutableInputsChanged = ( aIncrementalState ) => {
  if( !aIncrementalState || aIncrementalState.sFallback
    || !aIncrementalState.aPrevious || !aIncrementalState.aCurrent
  ){ return true; }
  const maPrevious = new Map( aIncrementalState.aPrevious.files.map(( aFile ) => (
    [ aFile.path, aFile ]
  )));
  const maCurrent = new Map( aIncrementalState.aCurrent.files.map(( aFile ) => (
    [ aFile.path, aFile ]
  )));
  for( const sPath of new Set([ ...maPrevious.keys(), ...maCurrent.keys() ]) ){
    const aBefore = maPrevious.get( sPath );
    const aAfter = maCurrent.get( sPath );
    if( aBefore?.metadata === aAfter?.metadata
      && JSON.stringify( aBefore?.kinds ) === JSON.stringify( aAfter?.kinds ) ){
      continue;
    }
    if([ ...( aBefore?.kinds || [] ), ...( aAfter?.kinds || []) ]
      .some(( sKind ) => sKind === "code" || sKind === "test" )){
      return true;
    }
  }
  return false;
};

// @implements s-9704c3
// @implements s-r8c2mw
// @implements s-9x2m7q
// @implements s-5m7q2x
// @tested-by #ut-8k2p4z
// #im-3b11e4a2
const fbSavedInputsCurrent = ( sRoot, aSaved,
  fvsChanged = fvsGitChanged, fReadFile = fs.readFileSync ) => {
  const aState = aSaved?.aState;
  if( !aState?.sRevision || !aState.aFile || !aState.aGitInput ){ return false; }
  const vsChanged = fvsChanged( sRoot, aState.sRevision );
  if( !vsChanged ){ return false; }
  const asChanged = new Set( vsChanged );
  const fRuntime = ( aFile ) => [ "source", "test", "config", "sidecar" ]
    .includes( aFile?.sKind );
  const fRuntimeCandidate = ( sPath ) => (
    !sPath.startsWith( ".concord/" )
      && /(?:^|\/)(?:test|tests)\/|\.(?:[cm]?[jt]sx?|bash|sh|rs|html|css|json)$/iu
        .test( sPath )
  );
  const asKnown = new Set( Object.keys( aState.aFile ));
  if( Object.keys( aState.aGitInput ).some(( sPath ) => fRuntime( aState.aFile[ sPath ])
    && !asChanged.has( sPath ))){ return false; }
  for( const sPath of vsChanged ){
    const aFile = aState.aFile[ sPath ];
    if( !asKnown.has( sPath )){
      if( !fRuntimeCandidate( sPath )){ continue; }
      if( Object.hasOwn( aState.aGitInput, sPath )){
        const sSaved = aState.aGitInput[ sPath ];
        if( sSaved === "<deleted>" ){
          if( fs.existsSync( path.join( sRoot, sPath ))){ return false; }
        } else {
          try{
            if( fsDigest( fReadFile( path.join( sRoot, sPath )))
              !== sSaved ){ return false; }
          } catch{ return false; }
        }
        continue;
      }
      return false;
    }
    if( !fRuntime( aFile )){ continue; }
    if( !Object.hasOwn( aState.aGitInput, sPath )){ return false; }
    try{
      if( fsDigest( fReadFile( path.join( sRoot, sPath )))
        !== aState.aGitInput[ sPath ] ){ return false; }
    } catch{ return false; }
  }
  return true;
};

const fvaRuntimeCoverageFinding = ( sRoot, reader, aDeps = {}) => {
  const faSavedState = aDeps.faSavedState || faIncrementalStateRead;
  const faInput = aDeps.faInput || faInputState;
  const faMap = aDeps.faMap || faMapForRoot;
  const faReviewRead = aDeps.faReviewRead || (( sPath, aCoverage, aMap ) => {
    const sReviewPath = aCoverage.sPathReview;
    return faReview(
      new ReviewReader( sPath, sReviewPath ).fsText(), aMap, sReviewPath
    );
  });
  const fbFindings = aDeps.fbFindings || fbHasFindings;
  const faPlan = aDeps.faPlan || faPlanIncremental;
  const aConfig = reader?.aConfig || {};
  const aCoverage = aConfig.aCoverage || aConfig.coverage;
  if( !aCoverage ){
    return [ "project declares no runtime coverage; add coverage settings and run concord spec-coverage" ];
  }
  const aSaved = faSavedState( sRoot );
  if( !aSaved || aSaved.bComplete !== true || !aSaved.aMeasurement ){
    return [ "no completed runtime coverage measurement is available; run concord spec-coverage" ];
  }
  const runner = new SuiteRunner( sRoot, () => {} );
  const fbInputsCurrent = aDeps.fbSavedInputsCurrent || fbSavedInputsCurrent;
  const bIndexedExecutableChange = aDeps.aIncrementalState
    ? fbExecutableInputsChanged( aDeps.aIncrementalState ) : false;
  const bCheckInputs = !aSaved.aState
    || bIndexedExecutableChange
    || ( !aDeps.aIncrementalState && !fbInputsCurrent( sRoot, aSaved ));
  const aCurrent = bCheckInputs
    ? faInput( sRoot, aCoverage, runner ) : aSaved.aState;
  if( aCurrent.sProblem ){
    return [ "runtime coverage inputs cannot be verified: " + aCurrent.sProblem
      + "; run concord spec-coverage" ];
  }
  const bLegacyState = !aCurrent.aContract || !aSaved.aState?.aContract;
  if( bLegacyState
    ? aCurrent.sContract !== aSaved.aState?.sContract
    : fsRuntimeContract( aCurrent ) !== fsRuntimeContract( aSaved.aState )
  ){
    const sRefresh = faRefreshReport( sRoot, aSaved, aCurrent, faPlan );
    return [ sRefresh || "runtime coverage measurement is stale for current source, tests, "
      + "dependencies, configuration, environment, or runner; run concord spec-coverage" ];
  }
  const aCtx = {
    sDirRoot: sRoot,
    aConfig: reader.aConfig,
    aCoverage
  };
  const aMap = faMap( aCtx, aSaved.aMeasurement );
  const sReviewPath = aCoverage.sPathReview;
  const aReview = faReviewRead( sRoot, aCoverage, aMap );
  if( !fbFindings( aMap, aReview )){ return []; }
  const vaFinding = [];
  aMap.vaRegion.filter(( aRegion ) => aRegion.vnUnit.length === 0)
    .forEach(( aRegion ) => vaFinding.push(
      `runtime coverage has unclassified region ${aRegion.sPath}:${aRegion.nFirst}-${aRegion.nLast}`
    ));
  aMap.vaRegion.filter(( aRegion ) => aRegion.bStale)
    .forEach(( aRegion ) => vaFinding.push(
      `runtime coverage is stale at ${aRegion.sPath}:${aRegion.nFirst}-${aRegion.nLast}`
    ));
  aMap.vaRegion.filter(( aRegion ) => aRegion.vnUnit.length > 0
    && aRegion.vsIdStmt.length === 0).forEach(( aRegion ) => vaFinding.push(
      `runtime-covered region has no specification at ${aRegion.sPath}:${aRegion.nFirst}-${aRegion.nLast}`
    ));
  ( aMap.aMeasurement.vaUnmeasured || []).forEach(( aEntry ) => (
    vaFinding.push( `runtime coverage has unmeasured ${aEntry.sKind} execution: ${aEntry.sText}` )
  ));
  aReview.vaMalformed.forEach(( aEntry ) => vaFinding.push(
    `coverage review entry is malformed at ${sReviewPath}:${aEntry.nLine}`
  ));
  aReview.vaStale.forEach(( aEntry ) => vaFinding.push(
    `coverage review entry is stale at ${sReviewPath}:${aEntry.nLine}`
  ));
  aReview.vaDischarged.forEach(( aEntry ) => vaFinding.push(
    `coverage review entry is discharged at ${sReviewPath}:${aEntry.nLine}`
  ));
  if( vaFinding.length === 0 ){
    vaFinding.push( "runtime coverage has blocking findings; run concord spec-coverage --report" );
  }
  return vaFinding;
};

module.exports = { fvaRuntimeCoverageFinding, fsRuntimeContract,
  fbExecutableInputsChanged, fbSavedInputsCurrent, faRefreshReport };
