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
  // #im-92e6f9d4
  // @tested-by #ut-8k1yyj
  onTestResult( aTest, aResult ){
    const sPathWindow = fsPathWindow( this.sDirRun, aResult.testFilePath );
    const aRecord = faRecordForResult({
      sDirRoot: this.sDirRoot,
      sSuite: this.sSuite,
      sPathTest: aResult.testFilePath,
      aCoverage: aResult.coverage || {},
      aWindow: fxJsonRead( sPathWindow ),
      index: this.index
    });
    aRecord.aSummary = {
      cPassed: aResult.numPassingTests || 0,
      cFailed: aResult.numFailingTests || 0,
      cSkipped: aResult.numPendingTests || 0
    };
    fs.writeFileSync(
      fsPathRecord( this.sDirRun, aResult.testFilePath ),
      JSON.stringify( aRecord )
    );
    fs.rmSync( sPathWindow, { force: true });
  }

  onRunComplete( setContext, aResults ){
    fs.writeFileSync(
      path.join( this.sDirRun, sFileSummary ),
      JSON.stringify( faSummaryForResults( aResults ))
    );
  }
}

module.exports = SpecCoverageReporter;
