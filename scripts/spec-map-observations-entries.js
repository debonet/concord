"use strict";

const { fazCount } = require( "./spec-map-observations-shared.js" );
const { fbLegacySpecificationLinkHashes } = require(
  "./specification-link-policy.js"
);
const reHeadingEntry = /^##[ \t]+(.*)$/;
const sTypeObservation = "o";
const sTypeTarget = "si";
const sReasonNoMarker = "heading does not open with an observation marker";

// @implements s-s94pmp
// @implements s-xz2yo9
// @tested-by #ut-4gbp84
// @tested-by #it-4exioy
// #im-2a922e76
const reMarker = /^\{#o-([a-z0-9]{6}|\?)(?: >([^}]*))?\}/;
// @implements s-k9m4v2
// @implements s-q8d2nm
// #im-2b31630a
// @tested-by #ut-u883f0
const reTarget = /^(([a-z])-[a-z0-9]{6})(?:@([0-9a-f]{7}))?$/;

// @implements s-k9m4v2
// @implements s-q8d2nm
// @implements s-v4j8pk
// @tested-by #it-5ihk05
// @tested-by #it-6oen6t
// @tested-by #ut-1kfpeb
// @tested-by #ut-u50k9h
// #im-1602b223
const faTargetParsed = ( sTarget, aKit ) => {
  const vsGroup = sTarget.match( reTarget );
  if( vsGroup === null ){
    return { sTarget, bForm: false, sId: null, sType: null, sStamp: null };
  }
  return {
    sTarget,
    bForm: true,
    sId: vsGroup[ 1 ],
    sType: vsGroup[ 2 ],
    sStamp: vsGroup[ 3 ] === undefined ? null : vsGroup[ 3 ],
    aMarker: aKit.faMarkerForId( vsGroup[ 1 ])
  };
};

const vtReasonForTarget = [
  [
    ( aTarget ) => !sTypeTarget.includes( aTarget.sType ),
    ( aTarget, aKit ) => (
      "target " + aTarget.sId + " names a line of type "
      + aKit.fsTypeLine( aTarget.sType )
    )
  ],
  [
    ( aTarget ) => aTarget.aMarker === null,
    ( aTarget ) => "target " + aTarget.sId + " does not resolve"
  ],
  [
    ( aTarget, n, vaTarget ) => vaTarget.findIndex(( aOther ) => (
      aOther.sId === aTarget.sId
    )) !== n,
    ( aTarget ) => "target " + aTarget.sId + " named twice"
  ]
];

// @implements s-5ydvru
// @implements s-2bgqv8
// @implements s-pq2erf
// @implements s-cdycib
// @implements s-oe1217
// @tested-by #ut-pchr40
// #im-937b900d
const fsReasonForTargets = ( vaTarget, aKit ) => {
  if( vaTarget.some(( aTarget ) => !aTarget.bForm )){
    return "target list in another form";
  }
  const aStampedSpec = vaTarget.find(( aTarget ) => (
    aTarget.sType === "s" && aTarget.sStamp !== null
    && !fbLegacySpecificationLinkHashes()
  ));
  if( aStampedSpec !== undefined ){
    return "hash-qualified specification reference is no longer supported";
  }
  const vsReason = vtReasonForTarget.flatMap(( tReason ) => {
    const aFound = vaTarget.find(( aTarget, n ) => (
      tReason[ 0 ]( aTarget, n, vaTarget )
    ));
    return aFound === undefined ? [] : [ tReason[ 1 ]( aFound, aKit )];
  });
  return vsReason.length === 0 ? null : vsReason[ 0 ];
};

const fsReasonForEntry = ( aEntry, aKit ) => (
  aEntry.sTitle === ""
    ? "empty title"
    : fsReasonForTargets( aEntry.vaTarget, aKit )
);

// @implements s-733el5
// @tested-by #ut-0r3b9q
// #im-f0ea09e1
const faEntryUnmarked = ( aBase, sHeading ) => {
  return {
    ...aBase,
    sId: null,
    bPlaceholder: false,
    bTargets: false,
    sToken: null,
    sTitle: "",
    vaTarget: [],
    sReason: sReasonNoMarker
  };
};

// @implements s-awl70k
// @implements s-s94pmp
// @implements s-k9m4v2
// #im-0cd2f3e0
// @tested-by #ut-p08ypo
const faEntryForHeading = ( aCtx, nLine, aKit ) => {
  const sLine = aCtx.vsLine[ nLine ];
  const sHeading = sLine.match( reHeadingEntry )[ 1 ];
  const aBase = {
    sPath: aCtx.sPath,
    nLine: nLine + 1,
    sHeading: sHeading.trim(),
    nOffset: aCtx.vnLineStart[ nLine ] + sLine.length - sHeading.length
  };
  const vsMarker = sHeading.match( reMarker );
  if( vsMarker === null ){ return faEntryUnmarked( aBase, sHeading );}
  const bPlaceholder = vsMarker[ 1 ] === "?";
  const aEntry = {
    ...aBase,
    sId: bPlaceholder ? null : sTypeObservation + "-" + vsMarker[ 1 ],
    bPlaceholder,
    bTargets: vsMarker[ 2 ] !== undefined,
    sToken: vsMarker[ 0 ],
    sTitle: sHeading.slice( vsMarker[ 0 ].length ).trim(),
    vaTarget: vsMarker[ 2 ] === undefined
      ? []
      : vsMarker[ 2 ].split( "," ).map(( sTarget ) => (
        faTargetParsed( sTarget, aKit )
      ))
  };
  return { ...aEntry, sReason: fsReasonForEntry( aEntry, aKit )};
};

// @implements s-79nr8u
// @implements s-dirf89
// #im-f403ad44
// @tested-by #ut-1ilqh1
const fsReasonForId = ( aEntry, azEntryForId, aKit ) => {
  if( azEntryForId.get( aEntry.sId ) > 1 ){
    return "id held by two or more entries";
  }
  return aKit.fbBodyInSpec( aEntry.sId.slice( 2 ))
    ? "id body held by a spec marker"
    : null;
};

const fvaEntryChecked = ( vaEntry, aKit ) => {
  const azEntryForId = fazCount( vaEntry
    .map(( aEntry ) => aEntry.sId )
    .filter(( sId ) => sId !== null ));
  return vaEntry.map(( aEntry ) => (
    aEntry.sReason !== null || aEntry.sId === null
      ? aEntry
      : { ...aEntry, sReason: fsReasonForId( aEntry, azEntryForId, aKit )}
  ));
};

// @implements s-fm48u9
// @implements s-7rzud7
// #im-cdbf2663
// @tested-by #ut-yc9w9i
const fvaEntryForFile = ( aFile, aKit ) => {
  if( aFile === null ){ return [];}
  const vsLine = aFile.sText.split( "\n" );
  const vsKind = aKit.fvsKindForLines( vsLine );
  const aCtx = {
    sPath: aFile.sPath, vsLine, vnLineStart: aKit.fvnLineStart( vsLine )
  };
  return fvaEntryChecked(
    vsLine
      .map(( sLine, nLine ) => nLine )
      .filter(( nLine ) => (
        vsKind[ nLine ] === "heading" && reHeadingEntry.test( vsLine[ nLine ])
      ))
      .map(( nLine ) => faEntryForHeading( aCtx, nLine, aKit )),
    aKit
  );
};

module.exports = {
  faTargetParsed, vtReasonForTarget, fsReasonForTargets, fsReasonForEntry,
  faEntryUnmarked, faEntryForHeading, fsReasonForId, fvaEntryChecked,
  fvaEntryForFile, reMarker, reTarget
};
