"use strict";

const { fsDuration } = require( "../project-index/scripts/command-timing.js" );

// @implements s-pusubv
// @implements s-6bmxne
// @implements s-w8xj3a
// @tested-by #ut-g3q3cd
// @tested-by #ut-2mu0fv
// @tested-by #ut-9c7m2q
// #im-678e8561
class JestTimingReporter {
  constructor({ fWriteErr = ( s ) => process.stderr.write( s )} = {}){
    this.fWriteErr = fWriteErr;
  }

  onRunComplete( _aContexts, aResults ){
    const vaSuite = ( aResults.testResults || [])
      .filter(( aSuite ) => Number.isFinite( aSuite.perfStats?.runtime )
        && aSuite.perfStats.runtime >= 0 );
    const vaRuntime = vaSuite.map(( aSuite ) => aSuite.perfStats.runtime );
    if( vaRuntime.length === 0 ){ return; }
    vaSuite.forEach(( aSuite ) => {
      const sName = aSuite.testFilePath || aSuite.displayName?.name || "suite";
      this.fWriteErr( `Jest suite [${sName}]: `
        + `${fsDuration( aSuite.perfStats.runtime )}\n` );
    });
    const nSuiteMs = vaRuntime.reduce(( nTotal, nRuntime ) => nTotal + nRuntime, 0 );
    this.fWriteErr( `Jest suite duration sum: ${fsDuration( nSuiteMs )}; `
      + "suite durations can overlap when Jest runs suites in parallel.\n" );
  }
}

module.exports = JestTimingReporter;
