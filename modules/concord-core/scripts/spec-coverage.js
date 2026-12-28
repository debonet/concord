"use strict";

const fs = require( "fs" );
const { faMeasurementRead } = require(
  "./spec-coverage-measurement-schema.js"
);
const {
  fsDirOut, fsPathMeasurement, SuiteRunner, fzMeasure
} = require( "./spec-coverage-measure.js" );
const { fzReport, fzQuery } = require( "./spec-coverage-query.js" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { faIncrementalStateRead } = require( "./incremental-test-state.js" );
const { faCheckFreshness, fzWriteCheckpoint } = require(
  "./successful-evidence-checkpoint.js"
);
const { fsTestPolicy, fzSaveTestCheckpoint } = require(
  "./incremental-test-command.js"
);
const { faReadDirty } = require( "./dirty-worklist.js" );

const fzSaveCoverageCheckpoint = ( aCtx, aState, nResult ) => {
  if( nResult !== 0 || !aState?.bComplete || !aState.aMeasurement ){ return; }
  fzSaveTestCheckpoint( aCtx.sDirRoot,
    { ...aState, aConfig: aCtx.aConfig }, "coverage" );
  fzSaveTestCheckpoint( aCtx.sDirRoot,
    { ...aState, aConfig: aCtx.aConfig }, "test" );
};

// @implements s-c4ht17
// @implements s-sywry8
// @implements s-vn5mcf
// @implements s-k77gwh
// @implements s-y27nq4
// @implements s-4e2e49
// @tested-by #it-un3j77
// @tested-by #it-jvpl25
// @tested-by #it-wde2ol
// @tested-by #it-rcis2u
// @tested-by #ut-gxm5w6
// @tested-by #ut-k8t1c2
// #im-581f4758
const fzMeasureAndReport = ( aCtx ) => {
  fs.mkdirSync( fsDirOut( aCtx.sDirRoot ), { recursive: true });
  const zMeasure = ( aCtx.fzMeasure || fzMeasure )( aCtx );
  if( zMeasure !== 0 ){ return zMeasure;}
  const aSaved = ( aCtx.faStateRead || faIncrementalStateRead )( aCtx.sDirRoot );
  const aState = aSaved || { aMeasurement: faMeasurementRead(
    fsPathMeasurement( aCtx.sDirRoot )) };
  const nReport = ( aCtx.fzReport || fzReport )( aCtx, aState.aMeasurement );
  fzSaveCoverageCheckpoint( aCtx, aState, nReport );
  return nReport;
};

// @implements s-ia6zkj
// @implements s-ofznxe
// @implements s-wrbysk
// @tested-by #ut-y7bor2
// @tested-by #ut-05gfpw
// @tested-by #ut-rkf6u0
// @tested-by #ut-j3qaf3
// @tested-by #ut-z7v3j1
// #im-3ed48beb
const fzMeasureChangedAndReport = ( aCtx, vsChanged ) => {
  if( vsChanged.length === 0 ){
    aCtx.fWriteErr( "spec-coverage: --changed requires at least one tag or file\n" );
    return 2;
  }
  fs.mkdirSync( fsDirOut( aCtx.sDirRoot ), { recursive: true });
  const zMeasure = ( aCtx.fzMeasure || fzMeasure )({ ...aCtx, vsChanged });
  if( zMeasure !== 0 ){ return zMeasure; }
  const aMeasurement = ( aCtx.faStateRead || faIncrementalStateRead )(
    aCtx.sDirRoot
  )?.aMeasurement
    || faMeasurementRead( fsPathMeasurement( aCtx.sDirRoot ));
  const aRun = aMeasurement?.aIncrementalRun;
  aCtx.fWrite( `Incremental coverage: complete; `
    + `${aRun?.cExecutedTestFiles || 0} test files executed, `
    + `${aRun?.cReusedTestFiles || 0} reused `
    + `(${aRun?.cExecutedTestUnits || 0} test units executed, `
    + `${aRun?.cReusedTestUnits || 0} reused); `
    + `${aRun?.cExecutedSourceFiles || 0} source files executed, `
    + `${aRun?.cReusedSourceFiles || 0} reused; measurement revision `
    + `${aMeasurement?.sRevision || "unknown"}; elapsed `
    + `${aRun?.nElapsedMs ?? "unknown"} ms\n` );
  const nReport = ( aCtx.fzReport || fzReport )( aCtx, aMeasurement );
  const aSaved = ( aCtx.faStateRead || faIncrementalStateRead )(
    aCtx.sDirRoot
  );
  fzSaveCoverageCheckpoint( aCtx, aSaved, nReport );
  return nReport;
};

const fzMeasureDefaultAndReport = ( aCtx ) => {
  const aDirty = ( aCtx.faReadDirty || faReadDirty )( aCtx.sDirRoot );
  if( aDirty.sProblem ){
    aCtx.fWriteErr( "spec-coverage: " + aDirty.sProblem + "\n" );
    return 1;
  }
  const aFresh = ( aCtx.faCheckFreshness || faCheckFreshness )(
    aCtx.sDirRoot, "coverage", fsTestPolicy( aCtx.aConfig, "coverage" )
  );
  if( aFresh.bReusable && !( aDirty.vaPath || []).length
    && !( aDirty.vaTag || []).length
  ){
    const aEvidence = aFresh.aPrevious.aEvidence || {};
    aCtx.fWrite( `Coverage: complete (reused checkpoint ${aFresh.aPrevious.sId}; `
      + "no relevant inputs changed)\n"
      + "Tests run: 0\n"
      + `Test units reused: ${aEvidence.cTestUnits || 0}\n`
      + `Test files reused: ${aEvidence.cTestFiles || 0}\n`
      + `Measurement revision: ${aFresh.aPrevious.sRevision || "unknown"}\n` );
    return 0;
  }
  const vaDirty = [ ...( aDirty.vaPath || [] ), ...( aDirty.vaTag || []) ];
  if( vaDirty.length ){
    return fzMeasureChangedAndReport( aCtx, Array.from( new Set([
      ...vaDirty, ...( aFresh.vaChangedPath || [])
    ])).sort() );
  }
  const zMeasure = ( aCtx.fzMeasure || fzMeasure )({
    ...aCtx, vsChanged: aFresh.vaChangedPath || []
  });
  if( zMeasure !== 0 ){ return zMeasure; }
  const aState = ( aCtx.faStateRead || faIncrementalStateRead )( aCtx.sDirRoot );
  const nReport = ( aCtx.fzReport || fzReport )( aCtx, aState?.aMeasurement
    || faMeasurementRead( fsPathMeasurement( aCtx.sDirRoot )));
  fzSaveCoverageCheckpoint( aCtx, aState, nReport );
  return nReport;
};

// @implements s-bnd004
// @implements s-xd7yc0
// @implements s-bbd75g
// @implements s-nk7r14
// @implements s-y27nq4
// @implements s-g4x1k4
// @implements s-1stcby
// #im-a51235ff
// @tested-by #it-42fcdv
// @tested-by #it-983hw4
// @tested-by #ut-hxc57m
// @tested-by #ut-h1wo7r
// @tested-by #it-wde2ol
// @tested-by #it-un3j77
// @tested-by #ut-6jky3h
// @tested-by #ut-zy0bmh
// @tested-by #ut-e6w159
// @tested-by #ut-v1x4q8
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps ) => {
  const aRead = ( aDeps || {}).faConfigRead
    ? aDeps.faConfigRead( sDirRoot )
    : new ConfigReader( sDirRoot ).faConfig();
  const sProblem = aRead.sProblem !== null
    ? aRead.sProblem
    : aRead.aConfig.aCoverage === undefined
      ? "concord.json declares no coverage"
      : null;
  if( sProblem !== null ){
    fWriteErr( "spec-coverage: " + sProblem + "\n" );
    return 2;
  }
  const aCtx = {
    sDirRoot,
    aConfig: aRead.aConfig,
    aCoverage: aRead.aConfig.aCoverage,
    fWrite,
    fWriteErr,
    runner: ( aDeps || {}).runner || new SuiteRunner( sDirRoot, fWriteErr ),
    fsTime: ( aDeps || {}).fsTime || (() => new Date().toISOString()),
    fzMeasure: ( aDeps || {}).fzMeasure,
    faStateRead: ( aDeps || {}).faStateRead,
    fzReport: ( aDeps || {}).fzReport,
    faCheckFreshness: ( aDeps || {}).faCheckFreshness,
    faReadDirty: ( aDeps || {}).faReadDirty
  };
  if( vsArg.length === 0 ){ return fzMeasureDefaultAndReport( aCtx );}
  if( vsArg.length === 1 && vsArg[ 0 ] === "--full" ){
    return fzMeasureAndReport( aCtx );
  }
  if( vsArg[ 0 ] === "--changed" ){
    return fzMeasureChangedAndReport( aCtx, vsArg.slice( 1 ));
  }
  if( [ "--report", "--sid", "--file" ].includes( vsArg[ 0 ])){
    return fzQuery( aCtx, vsArg );
  }
  fWriteErr( "spec-coverage: unknown argument " + vsArg[ 0 ]
    + "; use --changed <tag-or-file>..., --report, --sid <id> or --file <path>\n" );
  return 2;
};

module.exports = { fzMain, fzMeasureAndReport, fzMeasureChangedAndReport,
  fzMeasureDefaultAndReport };
