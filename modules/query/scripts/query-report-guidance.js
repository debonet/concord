"use strict";

const faGuidanceOperations = ({ aIndex, aReport, fsPlace, fsViaShown }) => {
  const { fsIdShown, fvsLineGrouped } = aReport;
  const fsStateForFollows = ( aFollows ) => {
    if( aFollows.sReason !== null ){ return aFollows.sReason;}
    return aFollows.bStale ? "stale" : "current";
  };
  const fvaFollowsNaming = ( aModel, aMarker ) => (
    aModel.aLines.vaFollows.filter(( aFollows ) => (
      aMarker.sId !== null && aFollows.sId === aMarker.sId
    ))
  );

  // @implements s-1xpgsb
  // @implements s-3g9qus
  // @implements s-5swn88
  // @implements s-zi228u
  // @implements s-prcyne
  // @tested-by #ut-ec1ne6
  // @tested-by #ut-tyqgok
  // @tested-by #ut-756cm3
  // #im-f833ba5b
  const fsGuidance = ( aModel, vsArg ) => fvsLineGrouped(
    aIndex.fvaLineOfType( aModel, "g" ).filter(( aMarker ) => (
      vsArg.length < 3 || ( aMarker.sFor || "" ).split( "," ).includes( vsArg[ 2 ])
    )),
    ( aMarker ) => [
      "  " + aMarker.nLine + "  " + fsIdShown( aMarker ) + "  "
      + ( aMarker.sFor || "" ) + fsViaShown( aMarker ) + "  "
      + ( vsArg.length < 3 ? aIndex.fsWords( aMarker.sText ) : aMarker.sText )
    ].concat( vsArg.length >= 3 ? [] : fvaFollowsNaming( aModel, aMarker ).map((
      aFollows
    ) => (
      "    " + fsPlace( aFollows ) + "  " + fsStateForFollows( aFollows )
    )))
  ).map(( sLine ) => sLine + "\n" ).join( "" );

  return { fsGuidance, fvaFollowsNaming, fsStateForFollows };
};

module.exports = { faGuidanceOperations };
