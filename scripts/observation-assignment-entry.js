"use strict";

// @implements s-e96112
// @implements s-xc3m7q
// @implements s-pu8x3m
// @implements s-f10zxs
// @implements s-mzimlc
// @implements s-xx6i82
// #im-240956b8
// @tested-by #it-scg6kw
// @tested-by #ut-csjy4e
// @tested-by #ut-epcuas
const fsPlace = ( aEntry ) => aEntry.sPath + ":" + aEntry.nLine;
const fsTargetsAssigned = ( vaTarget ) => vaTarget.map(( aTarget ) => (
  aTarget.sType === "s"
    ? aTarget.sId
    : aTarget.sStamp === null
    ? aTarget.sId + "@" + aTarget.aMarker.sHash
    : aTarget.sTarget
)).join( "," );

const faEditForEntry = ( aEntry, fsIdNew, aKit ) => {
  const vaStamp = aEntry.vaTarget.filter(( aTarget ) => (
    aTarget.sType === "s" ? aTarget.sStamp !== null : aTarget.sStamp === null
  ));
  if( !aEntry.bPlaceholder && vaStamp.length === 0 ){ return null;}
  const sId = aEntry.bPlaceholder ? fsIdNew() : aEntry.sId;
  const sPlace = fsPlace( aEntry ) + "  " + sId + "  ";
  return {
    aEntry,
    sToken: "{#" + sId
      + ( aEntry.bTargets ? " >" + fsTargetsAssigned( aEntry.vaTarget ) : "" )
      + "}",
    vsLine: ( aEntry.bPlaceholder
      ? [ sPlace + aKit.fsWords( aEntry.sTitle ) + "\n" ]
      : []
    ).concat( vaStamp.map(( aTarget ) => (
      sPlace + fsTargetsAssigned([ aTarget ]) + "\n"
    )))
  };
};

module.exports = { fsPlace, fsTargetsAssigned, faEditForEntry };
