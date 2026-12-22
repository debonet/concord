"use strict";

const { fsTypeLine } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );

// @implements s-5v2n8d
// @implements s-ewt3rr
// @implements s-dohidn
// @implements s-b05h80
// #im-7d802f56
// @tested-by #ut-u9enhk
const faGuidanceReferenceResolved = ({
  fsTypeForLine = ( sType ) => fsTypeLine( sType )
} = {}) => {
  const faLineForGuidanceId = ( aModel, sId ) => {
    const vaPlace = aModel.avaMarkerForId.get( sId ) || [];
    const vaBody = aModel.avaMarkerForBody.get( sId.slice( 2 )) || [];
    return {
      aLine: vaPlace.length === 1 ? vaPlace[ 0 ] : null,
      cPlace: vaPlace.length,
      sIdRetyped: vaPlace.length === 0 && vaBody.length === 1
        ? vaBody[ 0 ].sId : null,
      aNamed: vaBody.length === 0 ? null : vaBody[ 0 ]
    };
  };

  const fsReasonForGuidanceId = ( aFound, sMissing, sDuplicate ) => {
    if( aFound.cPlace > 1 ){ return sDuplicate;}
    if( aFound.sIdRetyped !== null ){
      return "retyped: now " + aFound.sIdRetyped + ", a line of type "
        + fsTypeLine( aFound.sIdRetyped[ 0 ]);
    }
    return aFound.aLine === null ? sMissing : null;
  };

  return ( aModel, aFollows ) => {
    const aFound = aFollows.bWell
      ? faLineForGuidanceId( aModel, aFollows.sId )
      : { aLine: null, cPlace: 0, sIdRetyped: null, aNamed: null };
    let sReason = aFollows.bWell
      ? fsReasonForGuidanceId( aFound, "no such guidance", "duplicate id" )
      : "malformed";
    if( sReason === null && aFound.aLine.sType !== "g" ){
      sReason = "names a line of type " + fsTypeForLine( aFound.aLine.sType );
    }
    const aLine = sReason === null ? aFound.aLine : null;
    return {
      ...aFollows,
      sReason,
      aLine,
      sPathNamed: aFound.aNamed === null ? null : aFound.aNamed.sPath,
      bStale: aLine !== null && aLine.sHash !== aFollows.sHash,
      bIdAbsent: aFollows.bWell && !aModel.avaMarkerForId.has( aFollows.sId )
    };
  };
};

module.exports = { faGuidanceReferenceResolved };
