"use strict";

const { faRoots, fasIdProved, fsWords } = require( "./spec-map-index.js" );
const {
  sMarkStale, fsMarkStale, fsPlaceRegion, fvsLineHeader, fsHeading
} = require( "./spec-coverage-map-report.js" );

// @implements s-g34sjl
// @implements s-a15jla
// @implements s-0295lu
// @tested-by #ut-3d8ojp
// #im-bed22043
const fsSid = ( aMap, aMarker ) => {
  const aModel = aMap.aLinks.aModel;
  const vaMarker = fvaMarkerBeneath( aModel, aMarker );
  const asId = new Set( vaMarker.map(( aM ) => aM.sId ).filter( Boolean ));
  const vaCall = aModel.vaCallTest.filter(( aCall ) => (
    aCall.vaStmt.some(( aStmt ) => asId.has( aStmt.sId ))
  ));
  const asCall = new Set( vaCall );
  const vaRegion = aMap.vaRegion.filter(( aRegion ) => (
    aRegion.vnUnit.some(( nUnit ) => (
      aMap.vaUnit[ nUnit ].vaCall.some(( aCall ) => asCall.has( aCall ))
  ))));
  const vsLine = fvsLineHeader( aMap.aMeasurement ).slice( 0, 1 ).concat(
    aMarker.sPath + ":" + aMarker.nLine + "  " + aMarker.sId + "  "
    + fsWords( aMarker.sText )
  ).concat( vaMarker.length > 1
    ? [ "statements beneath it: " + Array.from( asId )
      .filter(( sId ) => sId !== aMarker.sId ).join( ", " )]
    : []
  );
  if( vaCall.length === 0 ){
    return vsLine.concat( "no test proves " + aMarker.sId ).join( "\n" ) + "\n";
  }
  return vsLine
    .concat( fsHeading( "tests proving it", vaCall.length ))
    .concat( vaCall.map(( aCall ) => (
      "  " + aCall.sPath + ":" + ( aCall.nLine + 1 ) + "  " + aCall.sName
        + ( aMap.abTestStale.get( aCall.sPath ) ? sMarkStale : "" )
    )))
    .concat( fsHeading( "regions those tests execute", vaRegion.length ))
    .concat( vaRegion.map(( aRegion ) => (
      "  " + fsPlaceRegion( aRegion ) + fsMarkStale( aMap, aRegion )
    )))
    .join( "\n" ) + "\n";
};

const fvaMarkerBeneath = ( aModel, aMarker ) => {
  const vaRoot = faRoots( aModel, fasIdProved( aModel )).vaRoot;
  const avaConclusion = new Map( vaRoot.map(( aRoot ) => [
    aRoot.aMarker, aRoot.vaConclusion.map(( aC ) => aC.aMarker )
  ]));
  const asSeen = new Set([ aMarker ]);
  const vaTodo = [ aMarker ];
  while( vaTodo.length > 0 ){
    ( avaConclusion.get( vaTodo.pop()) || []).forEach(( aNext ) => {
      if( !asSeen.has( aNext )){
        asSeen.add( aNext );
        vaTodo.push( aNext );
    }});
  }
  return Array.from( asSeen );
};

module.exports = { fsSid, fvaMarkerBeneath };
