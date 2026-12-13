"use strict";

const { fvaEntryForFile } = require( "./spec-map-observations-entries.js" );

// @implements s-h5caok
// @implements s-xc3m7q
// @implements s-pu8x3m
// @implements s-f10zxs
// @implements s-xx6i82
// @implements s-r6t2k9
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

// @implements s-q1vbs8
// #im-ab2a41d5
// @tested-by #ut-w4x6qi
const fsTextEdited = ( sText, vaEdit ) => vaEdit
  .slice()
  .sort(( aA, aB ) => aB.aEntry.nOffset - aA.aEntry.nOffset )
  .reduce(( sAcc, aEdit ) => (
    sAcc.slice( 0, aEdit.aEntry.nOffset ) + aEdit.sToken
    + sAcc.slice( aEdit.aEntry.nOffset + aEdit.aEntry.sToken.length )
  ), sText );

// @implements s-hxmtfy
// @implements s-u1vl7x
// #im-2fca306f
// @tested-by #ut-gkylch
// @tested-by #it-scg6kw
const faAssignObservations = ( aFile, fsIdNew, aKit ) => {
  const vaEdit = fvaEntryForFile( aFile, aKit )
    .filter(( aEntry ) => aEntry.sReason === null )
    .map(( aEntry ) => faEditForEntry( aEntry, fsIdNew, aKit ))
    .filter( Boolean );
  return {
    bChanged: vaEdit.length > 0,
    sText: fsTextEdited( aFile.sText, vaEdit ),
    vsLine: vaEdit.flatMap(( aEdit ) => aEdit.vsLine )
  };
};

module.exports = {
  faAssignObservations, faEditForEntry, fsTextEdited, fsTargetsAssigned
};
