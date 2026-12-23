"use strict";

const { fxJsonRead } = require( "./spec-coverage-collect.js" );
const { fsPathMeasurement } = require( "./spec-coverage-measure.js" );
const { fzReport } = require( "./spec-coverage-query-report.js" );
const { fzSid } = require( "./spec-coverage-query-sid.js" );
const { fzFile } = require( "./spec-coverage-query-file.js" );
const { faIncrementalStateRead } = require( "./incremental-test-state.js" );

const afzQueryForFlag = {
  "--report": ( aCtx, aMeasurement ) => fzReport( aCtx, aMeasurement ),
  "--sid": ( aCtx, aMeasurement, sArg ) => fzSid( aCtx, aMeasurement, sArg ),
  "--file": ( aCtx, aMeasurement, sArg ) => fzFile( aCtx, aMeasurement, sArg )
};

// @implements s-qmobm8
// #im-94a36213
// @tested-by #ut-npynki
const fzQuery = ( aCtx, vsArg ) => {
  const aSaved = faIncrementalStateRead( aCtx.sDirRoot );
  const aMeasurement = fxJsonRead( fsPathMeasurement( aCtx.sDirRoot ))
    || aSaved?.aMeasurement;
  if( aMeasurement == null ){
    aCtx.fWriteErr( "spec-coverage: no completed measurement under "
      + "tmp/spec-coverage/; run npm run spec-coverage first\n" );
    return 1;
  }
  return afzQueryForFlag[ vsArg[ 0 ]]( aCtx, aMeasurement, vsArg[ 1 ]);
};

module.exports = { fzQuery };
