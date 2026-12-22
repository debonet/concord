"use strict";

const crypto = require( "crypto" );

// @implements s-c987d2
// @implements s-9v2k4f
// @implements s-010fd2
// @implements s-d312be
// @implements s-r8c2vn
// @implements s-aq7m4d
// @implements s-r4d8qm
// @implements s-n8p4va
// @implements s-4c2q9z
// @tested-by #ut-z4p6qa
// @tested-by #ut-mlolwv
// #im-dcfb9b1b
const fsIdForTarget = ( aTarget, maAssignedId ) => (
  maAssignedId?.get( aTarget ) || aTarget?.sId || null
);

const fsTextCanonical = ( aMarker, aRootRefs, maAssignedId,
  sTextRaw = aMarker.sTextRaw ) => {
  const vaInclusion = ( aRootRefs?.vaInclusion || [])
    .filter(( aIncl ) => aIncl.aMarker === aMarker
      && aIncl.sReason === null
      && fsIdForTarget( aIncl.aTarget, maAssignedId ) !== null )
    .sort(( aA, aB ) => aB.nRel - aA.nRel );
  return vaInclusion.reduce(( sText, aIncl ) => {
    if( aIncl.aTarget.sType !== "s" ){ return sText; }
    return sText.slice( 0, aIncl.nRel ) + "{"
      + fsIdForTarget( aIncl.aTarget, maAssignedId ) + "}"
      + sText.slice( aIncl.nRel + aIncl.sWritten.length );
  }, sTextRaw );
};

const fsRootsCanonical = ( aMarker, aRootRefs, maAssignedId ) => {
  const aList = ( aRootRefs?.vaList || []).find(( aEntry ) => (
    aEntry.aMarker === aMarker
  ));
  if( aList === undefined || aList.sReason !== null ){
    return ( aMarker.sList || "" ).replace(
      /\b(s-[a-z0-9]{6})@[0-9a-f]{7}\b/g, "$1"
    );
  }
  return JSON.stringify({
    arch: aList.bArch,
    roots: aList.vaRef.map(( aRef ) => aRef.sType === "s"
      ? fsIdForTarget( aRef.aTarget, maAssignedId )
      || ( aRef.sId || aRef.sLabel || "" ).replace(
        /\b(s-[a-z0-9]{6})@[0-9a-f]{7}\b/g, "$1"
      )
      : aRef.sRef )
  });
};

const fsHashWithText = ( aMarker, aRootRefs, maAssignedId, sText ) => {
  const sRoots = fsRootsCanonical( aMarker, aRootRefs, maAssignedId );
  const aImmutable = {
    id: aMarker.sId,
    text: sText,
    roots: sRoots,
    parts: aMarker.sParts,
    surface: aMarker.sSurface,
    audience: aMarker.sFor,
    via: aMarker.sVia,
    probe: aMarker.bProbe,
    notImplemented: aMarker.bNotImplemented,
    supersededBy: aMarker.sSupersededBy
  };
  return crypto.createHash( "sha256" )
    .update( JSON.stringify( aImmutable ), "utf8" ).digest( "hex" );
};

const fsHash = ( aMarker, aRootRefs, maAssignedId ) => fsHashWithText(
  aMarker, aRootRefs, maAssignedId,
  fsTextCanonical( aMarker, aRootRefs, maAssignedId )
);

const fsHashVersion2WhitespaceFallback = ( aMarker, aRootRefs, maAssignedId ) => (
  fsHashWithText( aMarker, aRootRefs, maAssignedId,
    fsTextCanonical( aMarker, aRootRefs, maAssignedId ).replace( /\s+$/u, "" )
  )
);

// @implements s-v4n8c2
// @tested-by #ut-kor9ez
// #im-6eeb5088
const faHashVersion2RawSpanCandidates = (
  aMarker, aRootRefs, maAssignedId, sRawSpan
) => {
  const sCanonical = fsTextCanonical(
    aMarker, aRootRefs, maAssignedId, sRawSpan
  );
  const sLegacyListBoundary = sCanonical.replace(
    /\n[ \t]*(?:\*|-)\s*$/u, "\n  "
  );
  return [
    sCanonical,
    sCanonical.replace( /\s+$/u, "" ),
    sLegacyListBoundary,
    sLegacyListBoundary.replace( /\s+$/u, "" )
  ]
    .map(( sText ) => fsHashWithText(
      aMarker, aRootRefs, maAssignedId, sText
    ));
};

// Kept byte-for-byte compatible to authenticate records during migration.
const fsHashVersion1ForText = ( aMarker, sText ) => {
  const sRoots = ( aMarker.sList || "" ).replace(
    /\b(s-[a-z0-9]{6})@[0-9a-f]{7}\b/g, "$1"
  );
  const aImmutable = {
    id: aMarker.sId,
    text: sText,
    roots: sRoots,
    parts: aMarker.sParts,
    surface: aMarker.sSurface,
    audience: aMarker.sFor,
    via: aMarker.sVia,
    probe: aMarker.bProbe,
    notImplemented: aMarker.bNotImplemented,
    supersededBy: aMarker.sSupersededBy
  };
  return crypto.createHash( "sha256" )
    .update( JSON.stringify( aImmutable ), "utf8" ).digest( "hex" );
};

const fsHashVersion1 = ( aMarker ) => fsHashVersion1ForText(
  aMarker, aMarker.sTextRaw
);

const fsHashVersion1WhitespaceFallback = ( aMarker ) => fsHashVersion1ForText(
  aMarker, aMarker.sTextRaw.replace( /\s+$/u, "" )
);

module.exports = {
  fsHash, fsHashVersion1, fsHashVersion1WhitespaceFallback,
  fsHashVersion2WhitespaceFallback, faHashVersion2RawSpanCandidates
};
