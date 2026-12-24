"use strict";

const { faQuerySidOperations } = require( "./query-report-sid.js" );

const faSidOperations = ({
  aIndex, aReport, fsPlace, fsRoot, fsLineForRecord
}) => {
  const { fsRegion } = aReport;
  const { fsSid, fsLineSidImplements } = faQuerySidOperations({
    aIndex, aReport, fsPlace
  });
  const fsStateForFollows = ( aFollows ) => {
    if( aFollows.sReason !== null ){ return aFollows.sReason;}
    return aFollows.bStale ? "stale" : "current";
  };
  const fvaFollowsNaming = ( aModel, aMarker ) => (
    aModel.aLines.vaFollows.filter(( aFollows ) => (
      aMarker.sId !== null && aFollows.sId === aMarker.sId
    ))
  );
  // @implements s-vh5sez
  // @implements s-4c6s2h
  // @implements s-67viow
  // @implements s-l1rarj
  // @implements s-ojtgvf
  // @implements s-cvfgqg
  // @tested-by #ut-r0mrzt
  // #im-9badcb18
  const afvsSidForType = {
    p: ( aModel, aMarker ) => aModel.aLines.vaTarget
      .filter(( aTarget ) => aTarget.aMarker === aMarker)
      .flatMap(( aTarget ) => [
        aTarget.sTarget + "  " + (
          aTarget.bForm ? aTarget.sReason || "resolves" : "malformed"
        )
      ].concat( aTarget.vsChildSpec.map(( sPath ) => "  child spec: " + sPath ))),
    d: ( aModel, aMarker ) => aModel.aLines.vaDefinition
      .filter(( aEntry ) => aEntry.aMarker === aMarker)
      .flatMap(( aEntry ) => [ "term: " + ( aEntry.sTerm || "" )]
        .concat( aEntry.vaUse.map( fsPlace ))),
    m: ( aModel, aMarker ) => fsRoot( aModel, aMarker ).trimEnd().split( "\n" ),
    i: ( aModel, aMarker ) => aModel.aLines.vaCheck
      .filter(( aCheck ) => aCheck.aMarker === aMarker)
      .flatMap(( aCheck ) => [ "status: " + aCheck.sStatus ]
        .concat( aCheck.vaRecord.map( fsLineForRecord ))),
    g: ( aModel, aMarker ) => fvaFollowsNaming( aModel, aMarker ).map((
      aFollows
    ) => fsPlace( aFollows ) + "  " + fsStateForFollows( aFollows ))
  };
  // @implements s-o4q3m9
  // @tested-by #ut-0y5q72
  // #im-dd6da0d4
  const fsSidAny = ( aModel, aMarker ) => {
    if( aMarker.sType === "s" ){ return fsSid( aModel, aMarker );}
    return [
      fsPlace( aMarker ) + "  " + aMarker.sId + "  "
      + aIndex.asNameForType[ aMarker.sType ]
    ].concat(
      aMarker.sType === "i" ? afvsSidForType.p( aModel, aMarker ) : [],
      afvsSidForType[ aMarker.sType ]( aModel, aMarker )
    ).join( "\n" ) + "\n";
  };

  return { fsSid, fsSidAny, fsLineSidImplements, afvsSidForType };
};

module.exports = { faSidOperations };
