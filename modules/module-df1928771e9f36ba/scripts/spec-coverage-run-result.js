"use strict";

// @implements s-9prjr2
// @implements s-vhve0l
// #im-6ac9351a
// @tested-by #ut-0pqnb8
// @tested-by #ut-mrxh2o
// @tested-by #ut-y7bor2
// @tested-by #ut-05gfpw
const fsWhyIncomplete = ( aRun ) => {
  const aSummary = aRun.aSummary;
  if( aSummary === null ){ return "jest exited " + aRun.xStatus;}
  if( aSummary.bInterrupted ){ return "the run was interrupted";}
  if( aSummary.cSuiteRuntimeError > 0 ){
    return aSummary.cSuiteRuntimeError + " test file(s) failed with no failing "
      + "test: " + aSummary.vsPathSuiteError.map(( sPath, n ) => (
        aSummary.vsSuiteError?.[ n ]
          ? sPath + " (" + aSummary.vsSuiteError[ n ].split( /\r?\n/ )
            .slice( 0, 3 ).join( " | " )
            + ")"
          : sPath
      )).join( ", " );
  }
  if( aSummary.cFailed > 0 ){
    return aSummary.cPassed + " passed, " + aSummary.cFailed + " failed, "
      + aSummary.cSkipped + " skipped";
  }
  return null;
};

module.exports = { fsWhyIncomplete };
