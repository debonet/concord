"use strict";

const faSidOperations = ({
  aIndex, aReport, fsPlace, fsRoot, fsLineForRecord
}) => {
  const { fsRegion } = aReport;
  const fsStateForLink = ( aLink ) => {
    if( aLink.sReason !== null ){ return aLink.sReason;}
    return aLink.bStale ? "stale" : "current";
  };
  // @implements s-e6bz23
  // @implements s-b9q7x3
  // @tested-by #ut-cl8vd9
  // #im-b3922551
  const fsLineSidImplements = ( aRef ) => (
    fsPlace( aRef ) + fsRegion( aRef ) + "  " + aRef.sTarget
    + "  " + ( aRef.sReason === null ? "current" : aRef.sReason )
    + ( aRef.bTest ? "  test" : "" )
  );
  // @implements s-qr72mj
  // @implements s-6gfnun
  // @tested-by #it-ullync
  // @tested-by #ut-6sv2nn
  // #im-7950e69d
  const fsSid = ( aModel, aStmt ) => {
    const vaLink = aModel.vaLink.filter(( aLink ) => aLink.sId === aStmt.sId );
    const vsLink = vaLink.length === 0
      ? [ "no link names " + aStmt.sId ]
      : vaLink.map(( aLink ) => (
        fsPlace( aLink ) + fsRegion( aLink ) + "  " + aLink.sId
        + "  " + fsStateForLink( aLink )
      ));
    const vsGuard = aModel.vaGuard
      .filter(( aGuard ) => aGuard.sId === aStmt.sId )
      .map(( aGuard ) => (
        fsPlace( aGuard ) + fsRegion( aGuard ) + "  " + aGuard.sId
        + "  " + fsStateForLink( aGuard ) + "  guard"
      ));
    const vsImplements = aModel.aLines.vaCodeRef
      .filter(( aRef ) => (
        aRef.sKind === "implements" && aRef.sTarget === aStmt.sId
      ))
      .map( fsLineSidImplements );
    return [
      fsPlace( aStmt ) + "  " + aStmt.sId + "  "
      + ( aStmt.bProbe ? "probe " : "" )
      + ( aStmt.bNotImplemented ? "not-yet-implemented " : "" )
      + aIndex.fsWords( aStmt.sText )
    ].concat( vsLink, vsGuard, vsImplements ).join( "\n" ) + "\n";
  };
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
