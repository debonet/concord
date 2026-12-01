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

  // @implements s-3dd31f@d5db4b0
  // @implements s-f728ge@d0bf2e9
  // @implements s-ujk1xp@559fff0
  // @tested-by #t-un3j77
  // @tested-by #t-68lgdx
  // @tested-by #t-l2m58j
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
    fs.writeFileSync(
      fsPathRecord( this.sDirRun, aResult.testFilePath ),
      JSON.stringify( aRecord )
    );
    fs.rmSync( sPathWindow, { force: true });
  }

  // @implements s-6qaxu0@d176234
  // @tested-by #t-wde2ol
  onRunComplete( setContext, aResults ){
    fs.writeFileSync(
      path.join( this.sDirRun, sFileSummary ),
      JSON.stringify( faSummaryForResults( aResults ))
    );
  }
}

module.exports = SpecCoverageReporter;
