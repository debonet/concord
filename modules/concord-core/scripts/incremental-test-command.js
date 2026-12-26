"use strict";

const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { SuiteRunner } = require( "./spec-coverage-suite-runner.js" );
const { fzMeasure } = require( "./spec-coverage-measure.js" );
const { faIncrementalStateRead } = require( "./incremental-test-state.js" );
const { fsPathMeasurement } = require( "./spec-coverage-measure.js" );
const { faMeasurementRead } = require(
  "./spec-coverage-measurement-schema.js"
);

const sUsage = "usage: concord test --changed <tag-or-file> [<tag-or-file> ...]\n";

// @implements s-ax2r6d
// @implements s-bn7f4k
// @implements s-cp8h5m
// @implements s-dq9j6n
// @implements s-er3k7p
// @implements s-5c73df
// @implements s-3f92e6
// @implements s-ob3w7z
// @implements s-re6z0c
// @tested-by #ut-w3r8n2
// #im-325616c4
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg[ 0 ] !== "--changed" || vsArg.length < 2 ){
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
    vsChanged: vsArg.slice( 1 )
  };
  const nExit = ( aDeps.fzMeasure || fzMeasure )( aCtx );
  if( nExit !== 0 ){ return nExit; }
  const aDone = ( aDeps.faStateRead || faIncrementalStateRead )( sDirRoot )
    || { aMeasurement: faMeasurementRead( fsPathMeasurement( sDirRoot )) };
  if( !aDone.aMeasurement ){
    fWriteErr( "concord test: the full run completed, but no reusable coverage "
      + "measurement could be loaded\n" );
    return 1;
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

module.exports = { fzMain, sUsage };
