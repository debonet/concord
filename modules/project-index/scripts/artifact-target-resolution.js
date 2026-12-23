"use strict";

const path = require( "path" );
const { fsKindForTarget, reTargetSlug } = require(
  "../../artifact-model/scripts/artifact-target-syntax.js"
);
const { fsTypeLine } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );

// @implements s-pirwy6
// @tested-by #ut-m1gdim
// @tested-by #it-4fhfpl
// #im-a8222705
const fsPathClean = ( sPath ) => (
  path.posix.normalize( sPath.replace( /\\/g, "/" )).replace( /\/+$/, "" )
);

const fbCodeTarget = ( sTarget, sPathSpecs = "specs" ) => {
  const sKind = fsKindForTarget( sTarget );
  if( sKind !== "path" ){ return false;}
  const sPath = fsPathClean( sTarget );
  return sPath !== sPathSpecs && !sPath.startsWith( sPathSpecs + "/" );
};

// @implements s-7h4j0s
// @tested-by #ut-mzr9vt
// #im-43e6f5ff
const fvsTargetForMarker = ( aMarker ) => (
  aMarker.sTargets === null ? [] : aMarker.sTargets.split( "," )
);

// @implements s-udgvnc
// @implements s-dhs2hx
// @implements s-rmpj20
// @implements s-bnd062
// @tested-by #ut-w0x3pe
// @tested-by #ut-4ogzfr
// #im-63758661
const faLineForId = ( aIndex, sId ) => {
  const vaPlace = aIndex.avaMarkerForId?.get( sId ) || [];
  const vaBody = aIndex.avaMarkerForBody?.get( sId.slice( 2 )) || [];
  const sIdRetyped = vaPlace.length === 0 && vaBody.length === 1
    ? vaBody[ 0 ].sId
    : null;
  return {
    aLine: vaPlace.length === 1 ? vaPlace[ 0 ] : null,
    cPlace: vaPlace.length,
    sIdRetyped,
    aNamed: vaBody.length === 0 ? null : vaBody[ 0 ]
  };
};

// @implements s-a2a778
// @tested-by #ut-g5u3dd
// @tested-by #ut-kq4rdb
// #im-9071ddc8
const fsReasonForFound = ( aFound, sNone, sTwice ) => {
  if( aFound.cPlace > 1 ){ return sTwice;}
  if( aFound.sIdRetyped !== null ){
    return "retyped: now " + aFound.sIdRetyped + ", a line of type "
      + fsTypeLine( aFound.sIdRetyped[ 0 ]);
  }
  return aFound.aLine === null ? sNone : null;
};

const fsReasonForTargetForm = ( sTarget ) => {
  if( sTarget === "" ){ return "empty target";}
  return fsKindForTarget( sTarget ) === null
    ? "target " + sTarget + " in no known form"
    : null;
};

// @implements s-0f78mr
// @implements s-u2gns6
// @implements s-8e3cfe
// #im-e867c1dd
// @tested-by #ut-xl70fg
const fsReasonForTargetFound = ( aModel, aEnv, sTarget ) => {
  const sKind = fsKindForTarget( sTarget );
  if( sKind === "id" ){
    return fsReasonForFound(
      faLineForId( aModel, sTarget ),
      "no marker holds it",
      "held by more than one marker"
    );
  }
  if( sKind === "collection" ){
    return aEnv.aFiles.fvaSpecCollection( sTarget ).sReason;
  }
  if( sKind === "path" ){
    const sPath = fsPathClean( sTarget );
    const bInSpec = aEnv.aFiles.fbPathInSpec === undefined
      ? sPath === "specs" || sPath.startsWith( "specs/" )
      : aEnv.aFiles.fbPathInSpec( sPath );
    if( !bInSpec ){
      return "pointer target is outside specs";
    }
    if( !sPath.endsWith( ".md" )){ return "target is not a spec file";}
    return aEnv.fbExists( sTarget ) ? null : "no such file or directory";
  }
  const vsGroup = sTarget.match( reTargetSlug );
  const bInSpec = aEnv.aFiles.fbPathInSpec === undefined
    ? vsGroup[ 1 ] === "specs"
      || vsGroup[ 1 ].startsWith( "specs/" )
    : aEnv.aFiles.fbPathInSpec( vsGroup[ 1 ] );
  if( !bInSpec ){
    return "pointer target is outside specs";
  }
  const aSpec = aModel.vaSpecParsed.find(( aSpecParsed ) => (
    aSpecParsed.sPath === vsGroup[ 1 ]
  ));
  if( aSpec === undefined ){ return "no such spec";}
  return aSpec.asSlug.has( vsGroup[ 2 ]) ? null : "no heading with that slug";
};

// @implements s-199eq4
// @implements s-dhs2hx
// @implements s-0f78mr
// @implements s-u2gns6
// @implements s-199eq4
// @implements s-h8q2vk
// #im-2eefbb43
// @tested-by #ut-d3zuuj
const faTargetResolved = ( aModel, aEnv, aMarker, sTarget ) => {
  const bForm = fsReasonForTargetForm( sTarget ) === null;
  const sKind = fsKindForTarget( sTarget );
  const aCollection = bForm && sKind === "collection"
    ? aEnv.aFiles.fvaSpecCollection( sTarget )
    : { vsPath: [] };
  const sIdRetyped = bForm && sKind === "id"
    ? faLineForId( aModel, sTarget ).sIdRetyped
    : null;
  return {
    aMarker,
    sPath: aMarker.sPath,
    nLine: aMarker.nLine,
    sRelationship: aMarker.sType === "p" ? "points-to" : "derived-from",
    sTarget,
    vsChildSpec: aCollection.vsPath,
    bForm,
    sIdRetyped,
    sReason: bForm ? fsReasonForTargetFound( aModel, aEnv, sTarget ) : null
  };
};

// @implements s-3ok5yk
// @tested-by #ut-83o43h
// @tested-by #ut-v6x3qf
// #im-263ef516
const fvaTargetForModel = ( aModel, aEnv ) => (
  aModel.vaMarker.filter(( aMarker ) => (
    !aMarker.bMalformed && aMarker.sType === "p" && aMarker.sTargets !== null
  )).flatMap(( aMarker ) => aMarker.sTargets.split( "," ).map(( sTarget ) => (
    faTargetResolved( aModel, aEnv, aMarker, sTarget )
  ))).concat(
    ( aModel.aRootRefs?.vaList || [])
      .filter(( aList ) => (
        aList.aMarker.sType === "s" || aList.aMarker.sType === "m"
      ))
      .flatMap(( aList ) => aList.vaRef.map(( aRef ) => ({
        aMarker: aList.aMarker,
        sPath: aList.aMarker.sPath,
        nLine: aList.aMarker.nLine,
        sRelationship: "derived-from",
        sTarget: aRef.aTarget?.sId || aRef.sId || aRef.sRef,
        vsChildSpec: [],
        bForm: aRef.sId !== null || aRef.sLabel !== null,
        sIdRetyped: aRef.sIdRetyped,
        sReason: aRef.sReason
      })))
  )
);

module.exports = {
  faLineForId,
  fsReasonForFound,
  fvsTargetForMarker,
  fvaTargetForModel,
  faTargetResolved,
  fsReasonForTargetFound,
  fsReasonForTargetForm,
  fsPathClean,
  fbCodeTarget
};
