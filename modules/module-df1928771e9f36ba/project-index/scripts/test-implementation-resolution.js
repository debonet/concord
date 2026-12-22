"use strict";

const { fbCallCoveredBy } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { faLineForId, fsReasonForFound } = require(
  "./artifact-target-resolution.js"
);
const { fsTypeLine } = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );

// @implements s-nlzsly
// @implements s-fiabr2
// @implements s-ljxzt6
// @implements s-dssqhc
// @tested-by #ut-yk1uqv
// @tested-by #it-cqbjzb
// #im-a3178064
const fsReasonForImplementsInTest = ( aImpl, aFound, vaCall ) => {
  if( !aImpl.bWell ){ return "malformed";}
  const sReason = fsReasonForFound(
    aFound, "no such statement", "duplicate id"
  );
  if( sReason !== null ){ return sReason;}
  if( aFound.aLine.sType !== "s" ){
    return "names a line of type " + fsTypeLine( aFound.aLine.sType );
  }
  if( aImpl.sHash !== "" && aFound.aLine.sHash !== aImpl.sHash ){
    return "stale hash";
  }
  const bProved = vaCall.some(( aCall ) => (
    aCall.sKind === "test" && fbCallCoveredBy( aCall, aFound.aLine )
  ));
  return bProved ? null : "no test it covers proves the statement";
};

// @implements s-dssqhc
// @tested-by #it-cqbjzb
// @tested-by #ut-9m7vzk
// #im-c8800cbd
const faImplementsInTest = ( aImpl, sPath, aIndex, vaCall ) => {
  const aFound = aImpl.bWell ? faLineForId( aIndex, aImpl.sId ) : null;
  return {
    sPath,
    nLine: aImpl.nLine,
    nRegionStart: aImpl.nRegionStart,
    nRegionEnd: aImpl.nRegionEnd,
    nSourceStartLine: aImpl.nSourceStartLine,
    nSourceEndLine: aImpl.nSourceEndLine,
    sKind: "implements",
    sTarget: aImpl.sId === null ? "" : aImpl.sId,
    sStamp: aImpl.sHash,
    bWell: aImpl.bWell,
    sText: aImpl.sText,
    sReason: fsReasonForImplementsInTest( aImpl, aFound, vaCall ),
    sId: aFound === null || aFound.aLine === null ? null : aFound.aLine.sId,
    bTest: true,
    sNameCall: null
  };
};

module.exports = { faImplementsInTest };
