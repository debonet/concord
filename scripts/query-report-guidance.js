"use strict";

const faGuidanceOperations = ({ aIndex, aReport, fsPlace }) => {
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
  // @implements s-v5vfac
  // @tested-by #ut-pt6s7k
  // #im-415ebf82
  const fsViaShown = ( aMarker ) => aMarker.bViaPrompt ? " via=prompt" : "";
  const fbForAudience = ( aMarker, sFor ) => (
    ( aMarker.sFor || "" ).split( "," ).includes( sFor )
  );
  // @implements s-trjdbr
  // @implements s-1xpgsb
  // @implements s-3g9qus
  // @implements s-k4mfcb
  // @implements s-zi228u
  // @implements s-prcyne
  // @tested-by #ut-ec1ne6
  // @tested-by #ut-tyqgok
  // @tested-by #ut-756cm3
  // #im-f833ba5b
  const fsGuidance = ( aModel, vsArg ) => fvsLineGrouped(
    aIndex.fvaLineOfType( aModel, "g" ).filter(( aMarker ) => (
      vsArg.length < 3 || fbForAudience( aMarker, vsArg[ 2 ])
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

  return { fsGuidance, fsViaShown, fvaFollowsNaming, fsStateForFollows };
};

module.exports = { faGuidanceOperations };
