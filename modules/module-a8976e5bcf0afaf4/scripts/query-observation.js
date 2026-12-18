"use strict";

const { faObservations } = require( "./observations.js" );
const { faSidObservation } = require( "./observation-query.js" );
const { faCreateObservationAnalysis } = require(
  "./observation-analysis.js"
);

// @implements s-g0kwig
// #im-2175c8c2
// @tested-by #ut-19yx4c
// @tested-by #ut-u1ywx1
const fzSidObservation = ( reader, sId, fWrite, fWriteErr, aServices ) => {
  const aModel = aServices.faModelForReader( reader, true );
  const fbSatisfied = aServices.faRoots(
    aModel, aServices.fasIdProved( aModel )
  ).fbSatisfied;
  const {
    faObservationsForModel, faKitForModel
  } = faCreateObservationAnalysis({
    faObservations,
    ...aServices.aObservationAnalysis
  });
  const aKit = faKitForModel( aModel, fbSatisfied );
  const aObservations = faObservationsForModel( aModel, fbSatisfied );
  const aSid = faSidObservation( aObservations, sId, aKit );
  if( aSid.sErr !== null ){
    fWriteErr( aSid.sErr );
    return 1;
  }
  fWrite( aSid.sOut );
  return 0;
};

module.exports = { fzSidObservation };
