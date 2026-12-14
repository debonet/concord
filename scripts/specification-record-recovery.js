"use strict";

const { fsHash, fsHashVersion1 } = require(
  "./specification-integrity-hash.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "./specification-integrity-writer.js"
);

// @implements s-3p9q6m
// @implements s-4h6t9m
// @implements s-8h2r4k
// @implements s-5m7c1v
// @implements s-5g2n8r
// @implements s-9t2g6m
// @implements s-9q3b6x
// @implements s-7x4m9p
// @implements s-c9w1h3
// @implements s-1n4q7v
// @implements s-q2b7f5
// @tested-by #ut-rst001
// @tested-by #ut-rst002
// @tested-by #ut-rst003
// @tested-by #ut-rst004
// @tested-by #ut-w0y5yh
// #im-ca668069
const fzRestoreRetiredSpecificationRecords = (
  sDirRoot, aModel, aLedger, vsIds
) => {
  const vaProblems = [];
  const vsRequested = Array.isArray( vsIds ) ? vsIds : [];
  if( !Array.isArray( vsIds ) || vsIds.length === 0 ){
    return { vaRestoredIds: [], vaProblems: [{
      sId: null, sReason: "at least one specification id is required"
    }]};
  }
  const asSeen = new Set();
  vsRequested.forEach(( sId ) => {
    if( asSeen.has( sId )){
      vaProblems.push({ sId, sReason: "duplicate requested id" });
      return;
    }
    asSeen.add( sId );
    const aRecord = aLedger?.statements?.[ sId ];
    if( aRecord === undefined ){
      vaProblems.push({ sId, sReason: "unknown specification id" });
      return;
    }
    if( aRecord.status !== "retired" ){
      vaProblems.push({ sId, sReason: "integrity record is not retired" });
      return;
    }
    const vaMatches = ( aModel?.vaMarker || []).filter(( aMarker ) => (
      aMarker.sType === "s" && aMarker.sId === sId
    ));
    if( vaMatches.length !== 1 || vaMatches[ 0 ].bMalformed ){
      vaProblems.push({ sId, sReason: vaMatches.length === 0
        ? "no active marker has this id"
        : "the active specification set does not contain exactly one valid marker" });
      return;
    }
    const aMarker = vaMatches[ 0 ];
    const nAlgorithmVersion = aLedger.version === 1
      ? 1 : aRecord.algorithmVersion;
    if( ![ 1, 2 ].includes( nAlgorithmVersion )
      || !/^[0-9a-f]{64}$/.test( aRecord.hash || "" )){
      vaProblems.push({ sId, sReason: "invalid saved integrity record" });
      return;
    }
    const sCurrentHash = nAlgorithmVersion === 1
      ? fsHashVersion1( aMarker )
      : fsHash( aMarker, aModel.aRootRefs );
    if( sCurrentHash !== aRecord.hash ){
      vaProblems.push({ sId,
        sReason: "active marker does not match the retained integrity hash" });
      return;
    }
  });
  if( vaProblems.length > 0 ){
    return { vaRestoredIds: [], vaProblems };
  }

  const aNext = JSON.parse( JSON.stringify( aLedger ));
  vsRequested.forEach(( sId ) => {
    aNext.statements[ sId ] = {
      ...aNext.statements[ sId ], status: "active"
    };
  });
  try{
    fzWriteSpecificationIntegrity( sDirRoot, { aNext });
  }
  catch( xError ){
    return { vaRestoredIds: [], vaProblems: [{
      sId: null, sReason: "cannot write specification integrity ledger: "
        + xError.message
    }]};
  }
  return { vaRestoredIds: vsRequested.slice(), vaProblems: [] };
};

module.exports = { fzRestoreRetiredSpecificationRecords };
