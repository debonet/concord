"use strict";

const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { fsWords } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const sArch = "arch";

// @implements s-m1i1rs
// @tested-by #it-moq1w3
// @tested-by #ut-7f3n1q
// #im-0583a64f
const fsTextReplaced = ( sText, vaReplace ) => (
  vaReplace
    .slice()
    .sort(( aA, aB ) => aB.nOffset - aA.nOffset )
    .reduce(( sAcc, aReplace ) => (
      sAcc.slice( 0, aReplace.nOffset ) + aReplace.sText
      + sAcc.slice( aReplace.nOffset + aReplace.nLength )
    ), sText )
);

// @implements s-jp7h01
// @tested-by #it-moq1w3
// @tested-by #ut-45d6r2
// #im-5edb696a
const faReplaceForEdit = ( aEdit ) => ({
  nOffset: aEdit.aMarker.nOffset,
  nLength: aEdit.aMarker.sToken.length,
  sText: aEdit.sToken
});

// @implements s-dglucu
// @implements s-53ztk4
// @tested-by #ut-4khke3
// @tested-by #it-6yum7p
// @implements s-d4ijf8
// @tested-by #ut-4khke3
// #im-9cf6e170
const fvaReplaceForInclusions = ( vaInclusion, sPath, asIdNewForMarker ) => (
  vaInclusion
    .filter(( aIncl ) => (
      aIncl.sPath === sPath
      && aIncl.sReason === null
      && aIncl.aRef.sLabel !== null
      && asIdNewForMarker.has( aIncl.aTarget )
    ))
    .map(( aIncl ) => ({
      nOffset: aIncl.nOffset,
      nLength: aIncl.sWritten.length,
      sText: "{" + asIdNewForMarker.get( aIncl.aTarget ) + "}"
    }))
);

// @implements s-mig032
// @implements s-mig027
// @implements s-60d2be
// @implements s-68ab71
// #im-fb5fe7ce
// @tested-by #ut-vv365h
const fsRefStamped = ( aRef, asIdNewForMarker ) => {
  if( aRef.sIdRetyped !== null ){ return null;}
  if( aRef.sLabel !== null ){
    const sId = asIdNewForMarker.get( aRef.aTarget );
    return sId;
  }
  if( aRef.aTarget.sType === "s" ){
    return aRef.sStamp === null ? null : aRef.sId;
  }
  return aRef.aTarget.sType === "m"
    ? /@[0-9a-f]{7}$/.test( aRef.sRef ) ? aRef.sId : null
    : aRef.sStamp === null ? aRef.sId + "@" + aRef.aTarget.sHash : null;
};

const fsRefRetyped = ( aRef ) => (
  aRef.sIdRetyped === null
    ? null
    : aRef.sIdRetyped.startsWith( "s-" ) || aRef.sIdRetyped.startsWith( "m-" )
      ? aRef.sIdRetyped
      : aRef.sIdRetyped + ( aRef.sStamp ? "@" + aRef.sStamp : "" )
);

const fsTargetsAssigned = ( aMarker, vaTargetRetyped ) => (
  aMarker.sTargets === null
    ? null
    : aMarker.sTargets.split( "," ).map(( sTarget ) => {
      const aTarget = vaTargetRetyped.find(( aT ) => (
        aT.sTarget === sTarget
      ));
      return aTarget === undefined ? sTarget : aTarget.sIdRetyped;
    }).join( "," )
);

const fsViaToken = ( aMarker ) => (
  aMarker.sVia === null ? "" : " via=" + aMarker.sVia
);

// @implements s-41v1mp
// #im-0e4544ee
// @tested-by #it-h7r3l6
// @tested-by #ut-j5fa8k
const fsTokenAssigned = ( aMarker, sId, sList, sTargets ) => (
  "{#" + sId
  + ( sList === null ? "" : " <" + sList )
  + ( sTargets === null ? "" : " >" + sTargets )
  + ( aMarker.sParts === null ? "" : " parts=" + aMarker.sParts )
  + ( aMarker.sSurface === null ? "" : " surface=" + aMarker.sSurface )
  + ( aMarker.bViaEarly ? fsViaToken( aMarker ) : "" )
  + ( aMarker.sFor === null ? "" : " for=" + aMarker.sFor )
  + ( aMarker.bViaEarly ? "" : fsViaToken( aMarker ))
  + ( aMarker.bProbe ? " probe" : "" )
  + ( aMarker.bNotImplemented ? " not-yet-implemented" : "" ) + "}"
);

const fsListWithArch = ( aList, vsRef ) => (
  aList.nArch < 0
    ? vsRef
    : vsRef.slice( 0, aList.nArch ).concat(
      "arch", vsRef.slice( aList.nArch )
    )
).join( "," );

// @implements s-41v1mp
// @implements s-r8f6m1
// @implements s-y5q2c7
// @implements s-e9v4n3
// #im-fa64407a
// @tested-by #ut-5z0xh9
const faEditForMarker = (
  aMarker, aList, asIdNewForMarker, vaTargetRetyped
) => {
  const sIdNew = asIdNewForMarker.get( aMarker );
  const sId = sIdNew || aMarker.sIdPart;
  const vaRef = aList === undefined ? [] : aList.vaRef;
  const vsStamp = vaRef.map(( aRef ) => fsRefStamped(
    aRef, asIdNewForMarker
  ));
  const vsRetyped = vaRef.map( fsRefRetyped );
  const sListResolved = vaRef.length === 0
    ? aMarker.sList
    : fsListWithArch( aList, vaRef.map(( aRef, n ) => (
      vsStamp[ n ] || vsRetyped[ n ] || aRef.sRef
    )));
  const sList = sListResolved === null ? null : sListResolved.replace(
    /\b(s-[a-z0-9]{6})@[0-9a-f]{7}\b/g, "$1"
  );
  const fsPlaced = ( s ) => fsPlace( aMarker ) + "  " + s + "\n";
  return {
    aMarker,
    sIdNew,
    bListChanged: sList !== aMarker.sList,
    vsStamp: vsStamp.filter( Boolean ).map(( sStamp ) => (
      fsPlaced( sId + "  <" + sStamp )
    )),
    vsRetype: vaRef
      .filter(( aRef ) => aRef.sIdRetyped !== null )
      .concat( vaTargetRetyped.map(( aTarget ) => ({
        sId: aTarget.sTarget, sIdRetyped: aTarget.sIdRetyped
      })))
      .map(( aRef ) => fsPlaced(
        aRef.sId + " -> " + aRef.sIdRetyped
      )),
    sToken: fsTokenAssigned(
      aMarker, sId, sList, fsTargetsAssigned( aMarker, vaTargetRetyped )
    )
  };
};

// @implements s-j52fzc
// @implements s-r8f6m1
// @implements s-y5q2c7
// @implements s-e9v4n3
// @implements s-68ab71
// @tested-by #ut-v7wgmr
// @implements s-8l7d01
// @implements s-bi88st
// #im-389adff3
const fvaEditForSpec = ( aModel, vaMarker, aRoots, asIdNewForMarker ) => (
  vaMarker
    .map(( aMarker ) => faEditForMarker(
      aMarker,
      aRoots.alistForMarker.get( aMarker ),
      asIdNewForMarker,
      aModel.aLines.vaTarget.filter(( aTarget ) => (
        aTarget.aMarker === aMarker
        && aTarget.sRelationship === "points-to"
        && aTarget.sIdRetyped !== null
      ))
    ))
    .filter(( aEdit ) => (
      aEdit.sIdNew !== undefined
      || aEdit.bListChanged
      || aEdit.vsStamp.length > 0
      || aEdit.vsRetype.length > 0
    ))
);

const moduleExports = {
  fvaEditForSpec,
  faReplaceForEdit,
  fvaReplaceForInclusions,
  fsTextReplaced,
  fsRefStamped,
  fsRefRetyped
};

module.exports = moduleExports;
