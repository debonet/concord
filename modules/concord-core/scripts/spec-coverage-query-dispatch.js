"use strict";

const { faMeasurementRead } = require(
  "./spec-coverage-measurement-schema.js"
);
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
// @implements s-3f92e6
// #im-94a36213
// @tested-by #ut-npynki
// @tested-by #ut-v3b8n4
const fzQuery = ( aCtx, vsArg ) => {
  const aSaved = faIncrementalStateRead( aCtx.sDirRoot );
  const aMeasurement = faMeasurementRead( fsPathMeasurement( aCtx.sDirRoot ))
    || aSaved?.aMeasurement;
  if( aMeasurement == null ){
    aCtx.fWriteErr( "spec-coverage: measurement is unavailable or "
      + "incompatible under tmp/spec-coverage/; run concord spec-coverage "
      + "to create a current full measurement\n" );
    return 1;
  }
  return afzQueryForFlag[ vsArg[ 0 ]]( aCtx, aMeasurement, vsArg[ 1 ]);
};

module.exports = { fzQuery };
