"use strict";

const { fsSid } = require( "./spec-coverage-map.js" );
const { faMapForRoot } = require( "./spec-coverage-query-map.js" );

// @implements s-q18fnp
// @implements s-lhwdqe
// @implements s-f8r3w6
// @implements s-8v5k2d
// #im-af335da5
// @tested-by #it-hz4ze6
// @tested-by #it-gzzc7m
// @tested-by #it-ope517
// @tested-by #it-cf7amt
// @tested-by #ut-mld9ku
const fsProblemForId = ( sId, cMarker ) => (
  cMarker === 0
    ? "spec-coverage: no spec marks " + sId + "\n"
    : "spec-coverage: " + sId + " is marked at " + cMarker + " places\n"
);

const fzSid = ( aCtx, aMeasurement, sId ) => {
  const aMap = faMapForRoot( aCtx, aMeasurement );
  const vaMarker = aMap.aLinks.aModel.avaMarkerForId.get( sId ) || [];
  if( vaMarker.length !== 1 ){
    aCtx.fWriteErr( fsProblemForId( sId, vaMarker.length ));
    return 1;
  }
  const sReport = fsSid( aMap, vaMarker[ 0 ]);
  aCtx.fWrite( sReport );
  return sReport.includes( "no test proves " + sId + "\n" ) ? 1 : 0;
};

module.exports = { fzSid };
