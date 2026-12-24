"use strict";

const faQuerySidOperations = ({ aIndex, aReport, fsPlace }) => {
  const { fsRegion } = aReport;

  // @implements s-qr72mj
  // @implements s-6gfnun
  // @implements s-e6bz23
  // @implements s-b9q7x3
  // @tested-by #it-ullync
  // @tested-by #ut-6sv2nn
  // @tested-by #ut-cl8vd9
  // #im-7950e69d
  const fsLineSidImplements = ( aRef ) => (
    fsPlace( aRef ) + fsRegion( aRef ) + "  " + aRef.sTarget
    + "  " + ( aRef.sReason === null ? "current" : aRef.sReason )
    + ( aRef.bTest ? "  test" : "" )
  );
  const fsStateForLink = ( aLink ) => {
    if( aLink.sReason !== null ){ return aLink.sReason;}
    return aLink.bStale ? "stale" : "current";
  };
  const fsSid = ( aModel, aStmt ) => {
    const vaLink = aModel.vaLink.filter(( aLink ) => aLink.sId === aStmt.sId );
    const vsLink = vaLink.length === 0
      ? [ "no link names " + aStmt.sId ]
      : vaLink.map(( aLink ) => (
        fsPlace( aLink ) + fsRegion( aLink ) + "  " + aLink.sId
        + "  " + fsStateForLink( aLink )
      ));
    const vsGuard = aModel.vaGuard
      .filter(( aGuard ) => aGuard.sId === aStmt.sId)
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

  return { fsSid, fsLineSidImplements };
};

module.exports = { faQuerySidOperations };
