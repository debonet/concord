"use strict";

const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { SuiteRunner } = require( "./spec-coverage-suite-runner.js" );
const { fzMeasure } = require( "./spec-coverage-measure.js" );
const { faIncrementalStateRead } = require( "./incremental-test-state.js" );
const { fsPathMeasurement } = require( "./spec-coverage-measure.js" );
const { faMeasurementRead } = require(
  "./spec-coverage-measurement-schema.js"
);
const { faCheckFreshness, fzWriteCheckpoint } = require(
  "./successful-evidence-checkpoint.js"
);
const { faEnvironmentForTests } = require( "./incremental-test-state.js" );
const { faReadDirty } = require( "./dirty-worklist.js" );

const sUsage = "usage: concord test [--full | --changed <tag-or-file> [<tag-or-file> ...]]\n";
const fsTestPolicy = ( aConfig, sCheck = "test" ) => JSON.stringify({
  sPolicy: sCheck + "-evidence-v1", aCoverage: aConfig.aCoverage,
  sRuntime: process.version,
  aEnvironment: faEnvironmentForTests( process.env,
    aConfig.aCoverage?.vsEnvironment || [] )
});

// @implements s-e2x8q4
// @tested-by #ut-r6q4z2
// #im-f63820be
const fvaRootsForConfig = ( aConfig ) => Array.from( new Set([
  ...( aConfig.dirs_specs || []), ...( aConfig.dirs_intents || []),
  ...( aConfig.dirs_guidance || []), ...( aConfig.vsDirTest || []),
  ...( aConfig.aCoverage?.vsDirSource || [])
].filter( ( sPath ) => typeof sPath === "string" )));

const fzSaveTestCheckpoint = ( sRoot, aState, sCheck = "test" ) => {
  if( !aState?.bComplete || !aState.aMeasurement ){ return; }
  const vaInput = Object.entries( aState.aState?.aFile || {}).map(([ sPath, aFile ]) => ({
    sPath, sKind: aFile.sKind, sHash: aFile.sHash,
    vaArtifact: Object.entries( aState.aState?.aTagPath || {})
      .filter(([, vaPath ]) => ( Array.isArray( vaPath )
        ? vaPath.includes( sPath ) : vaPath === sPath )).map(([ sId ]) => sId )
  }));
  const vaArtifact = Object.keys( aState.aState?.aTestUnits || {})
    .flatMap(( sPath ) => aState.aState.aTestUnits[ sPath ] || [])
    .map(( aUnit ) => "#" + aUnit.sId );
  fzWriteCheckpoint( sRoot, sCheck, {
    sPolicy: fsTestPolicy( aState.aConfig || {}, sCheck ), vaInput, vaArtifact,
    vaRoot: fvaRootsForConfig( aState.aConfig || {} ),
    sRevision: aState.aMeasurement.sRevision,
    aEvidence: { cTestFiles: vaInput.filter(( a ) => a.sKind === "test" ).length,
      cTestUnits: vaArtifact.length,
      sMeasurementRevision: aState.aMeasurement.sRevision }
  });
};

// @implements s-pn4lzd
// @implements s-bn7f4k
// @implements s-cp8h5m
// @implements s-dq9j6n
// @implements s-er3k7p
// @implements s-5c73df
// @implements s-3f92e6
// @implements s-ob3w7z
// @implements s-re6z0c
// @tested-by #ut-w3r8n2
// @tested-by #ut-v75l9g
// @tested-by #ut-x2m8v4
// #im-325616c4
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  const bFull = vsArg.length === 1 && vsArg[ 0 ] === "--full";
  const bChanged = vsArg[ 0 ] === "--changed" && vsArg.length >= 2;
  const bDefault = vsArg.length === 0;
  if( !bFull && !bChanged && !bDefault ){
    fWriteErr( sUsage );
    return 2;
  }
  const aRead = ( aDeps.faConfigRead || (( sRoot ) => (
    new ConfigReader( sRoot ).faConfig()
  )))( sDirRoot );
  if( aRead.sProblem || !aRead.aConfig.aCoverage ){
    fWriteErr( "concord test: " + ( aRead.sProblem
      || "concord.json declares no coverage suites" ) + "\n" );
    return 2;
  }
  const aCtx = {
    sDirRoot,
    aConfig: aRead.aConfig,
    aCoverage: aRead.aConfig.aCoverage,
    fWrite,
    fWriteErr,
    runner: aDeps.runner || new SuiteRunner( sDirRoot, fWriteErr ),
    fsTime: aDeps.fsTime || (() => new Date().toISOString()),
    vsChanged: []
  };
  let vsChanged = bChanged ? vsArg.slice( 1 ) : null;
  if( bDefault ){
    const aDirty = ( aDeps.faReadDirty || faReadDirty )( sDirRoot );
    if( aDirty.sProblem ){
      fWriteErr( "concord test: " + aDirty.sProblem + "\n" );
      return 1;
    }
    const aFresh = ( aDeps.faCheckFreshness || faCheckFreshness )(
      sDirRoot, "test", fsTestPolicy( aRead.aConfig )
    );
    if( aFresh.bReusable && ( aDirty.vaPath || []).length === 0
      && ( aDirty.vaTag || []).length === 0
    ){
      const aState = aFresh.aPrevious.aEvidence || {};
      fWrite( `Incremental test results: reused checkpoint ${aFresh.aPrevious.sId}; `
        + `${aState.cTestUnits || 0} test units across ${aState.cTestFiles || 0} `
        + `test files reused; `
        + `checks run: 0\n` );
      return 0;
    }
    vsChanged = [ ...( aFresh.vaChangedPath || [] ),
      ...( aDirty.vaPath || [] ), ...( aDirty.vaTag || []) ];
    if( !aFresh.aPrevious && !( aDirty.vaPath || []).length
      && !( aDirty.vaTag || []).length
    ){
      vsChanged = [];
    }
  }
  if( !bFull ){
    aCtx.vsChanged = vsChanged;
  } else {
    aCtx.vsChanged = undefined;
  }
  const nExit = ( aDeps.fzMeasure || fzMeasure )( aCtx );
  if( nExit !== 0 ){ return nExit; }
  const aDone = ( aDeps.faStateRead || faIncrementalStateRead )( sDirRoot )
    || { aMeasurement: faMeasurementRead( fsPathMeasurement( sDirRoot )) };
  if( !aDone.aMeasurement ){
    fWriteErr( "concord test: the full run completed, but no reusable coverage "
      + "measurement could be loaded\n" );
    return 1;
  }
  if( aDone.aState ){
    fzSaveTestCheckpoint( sDirRoot, { ...aDone,
      aConfig: aRead.aConfig });
  }
  const aSummary = Object.values( aDone.aMeasurement.aSuite || {})
    .reduce(( aTotal, aSuite ) => ({
      cPassed: aTotal.cPassed + aSuite.cPassed,
      cFailed: aTotal.cFailed + aSuite.cFailed,
      cSkipped: aTotal.cSkipped + aSuite.cSkipped
    }), { cPassed: 0, cFailed: 0, cSkipped: 0 });
  fWrite( `Incremental test results: ${aSummary.cPassed} passed, `
    + `${aSummary.cFailed} failed, ${aSummary.cSkipped} skipped\n` );
  return aSummary.cFailed === 0 ? 0 : 1;
};

module.exports = { fzMain, sUsage, fsTestPolicy, fvaRootsForConfig,
  fzSaveTestCheckpoint };
