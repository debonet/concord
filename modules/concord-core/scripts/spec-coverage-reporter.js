"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  sFileSummary,
  SourceIndex,
  faRecordForResult,
  fsPathWindow,
  fsPathRecord,
  fxJsonRead,
  faSummaryForResults
} = require( "./spec-coverage-collect.js" );

class SpecCoverageReporter {
  constructor( aGlobalConfig, aOption ){
    this.sDirRun = aOption.sDirRun;
    this.sDirRoot = aOption.sDirRoot;
    this.sSuite = aOption.sSuite;
    this.index = new SourceIndex();
  }

  // @implements s-mrpnyc
  // @implements s-awzsyv
  // @implements s-vt8d3r
  // #im-92e6f9d4
  // @tested-by #ut-8k1yyj
  onTestResult( aTest, aResult ){
    const sPathWindow = fsPathWindow( this.sDirRun, aResult.testFilePath );
    const aWindow = fxJsonRead( sPathWindow );
    const aRecord = faRecordForResult({
      sDirRoot: this.sDirRoot,
      sSuite: this.sSuite,
      sPathTest: aResult.testFilePath,
      aCoverage: aResult.coverage || {},
      aWindow,
      index: this.index
    });
    aRecord.aSummary = {
      cPassed: aResult.numPassingTests || 0,
      cFailed: aResult.numFailingTests || 0,
      cSkipped: aResult.numPendingTests || 0
    };
    if( Number.isFinite( aResult.perfStats?.runtime )
      && aResult.perfStats.runtime >= 0
    ){ aRecord.nElapsedMs = aResult.perfStats.runtime; }
    fs.writeFileSync(
      fsPathRecord( this.sDirRun, aResult.testFilePath ),
      JSON.stringify( aRecord )
    );
    fs.rmSync( sPathWindow, { force: true });
  }

  // @implements s-vc6f91
  // @tested-by #ut-px9v2s
  // #im-65e4b85f
  onRunComplete( setContext, aResults ){
    fs.writeFileSync(
      path.join( this.sDirRun, sFileSummary ),
      JSON.stringify( faSummaryForResults( aResults ))
    );
  }
}

module.exports = SpecCoverageReporter;
