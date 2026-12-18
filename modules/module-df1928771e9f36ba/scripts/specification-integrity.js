"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  fsHash, fsHashVersion1, fsHashVersion1WhitespaceFallback,
  fsHashVersion2WhitespaceFallback, faHashVersion2RawSpanCandidates
} = require( "./specification-integrity-hash.js" );
const { sFile } = require( "./specification-integrity-writer.js" );

const faEmpty = () => ({ version: 2, statements: {} });
const faRawMarkerSpan = ( aMarker, aModel ) => {
  if( !Number.isInteger( aMarker.nOffset )
    || typeof aMarker.sToken !== "string" ){ return null; }
  const aFile = aModel.vaSpecParsed?.find(( aSpec ) => (
    aSpec.sPath === aMarker.sPath
  )) || aModel.vaCode?.find(( aCode ) => aCode.sPath === aMarker.sPath)
    || aModel.aFiles?.faFile?.( aMarker.sPath );
  if( typeof aFile?.sText !== "string" ){ return null; }
  const aNext = aModel.vaMarker.filter(( aCandidate ) => (
    aCandidate.sPath === aMarker.sPath
    && Number.isInteger( aCandidate.nOffset )
    && aCandidate.nOffset > aMarker.nOffset
  )).sort(( aA, aB ) => aA.nOffset - aB.nOffset )[ 0 ];
  return aFile.sText.slice( aMarker.nOffset + aMarker.sToken.length,
    aNext?.nOffset ?? aFile.sText.length );
};
const faRead = ( sDirRoot ) => {
  const sPath = path.join( sDirRoot, sFile );
  if( !fs.existsSync( sPath )){ return { sPath, aLedger: null, sProblem: null }; }
  try{
    const aLedger = JSON.parse( fs.readFileSync( sPath, "utf8" ));
    if( ![ 1, 2 ].includes( aLedger?.version ) || aLedger.statements === null
      || typeof aLedger.statements !== "object"
      || Array.isArray( aLedger.statements )){
      return { sPath, aLedger: null, sProblem: "invalid specification-hashes.json schema" };
    }
    return { sPath, aLedger, sProblem: null };
  }
  catch( xError ){
    return { sPath, aLedger: null, sProblem: "cannot read specification-hashes.json: " + xError.message };
  }
};

// @implements s-p6ho61
// @implements s-8cqm52
// @implements s-e1w4a9
// @implements s-2130ed
// @implements s-813df2
// @implements s-72ad21
// @implements s-k7b2mt
// @implements s-xu3ma9
// @implements s-zd4t1n
// @implements s-q3c7wx
// @implements s-t8m5qd
// @implements s-v3c8nj
// @implements s-m4f9wx
// @implements s-9v2k4f
// @implements s-4c2q9z
// @implements s-89075f
// @implements s-49e640
// @implements s-6518fa
// @implements s-31ec08
// @tested-by #ut-b72ydh
// @tested-by #ut-yxbjv5
// @tested-by #ut-9j0i3s
// @tested-by #ut-wdknqt
// @tested-by #ut-7cc9y1
// @tested-by #ut-mgq7uv
// @tested-by #ut-ws2fa1
// #im-ae971eb2
const faSpecificationIntegrity = ( sDirRoot, aModel, {
  maAssignedId, bMigrateLegacy = false
} = {}) => {
  const aRead = faRead( sDirRoot );
  if( aRead.sProblem !== null ){
    return { ...aRead, vaProblem: [{ sProblem: aRead.sProblem }] };
  }
  const aLedger = aRead.aLedger || faEmpty();
  const vaMarker = aModel.vaMarker.filter(( aMarker ) => (
    aMarker.sType === "s" && aMarker.sId !== null && !aMarker.bMalformed
  ));
  const maCurrent = new Map();
  const vaProblem = [];
  const vaViolation = [];
  vaMarker.forEach(( aMarker ) => {
    const vaDuplicate = maCurrent.get( aMarker.sId ) || [];
    vaDuplicate.push( aMarker );
    maCurrent.set( aMarker.sId, vaDuplicate );
  });
  maCurrent.forEach(( va, sId ) => {
    if( va.length > 1 ){
      va.forEach(( aMarker ) => vaViolation.push({
        sPath: aMarker.sPath, nLine: aMarker.nLine,
        sProblem: "duplicate specification id #" + sId
      }));
    }
  });
  const bLedgerV1 = aLedger.version === 1;
  const aNext = bMigrateLegacy && bLedgerV1
    ? faEmpty()
    : JSON.parse( JSON.stringify( aLedger ));
  const asPresent = new Set();
  if( aRead.aLedger === null ){
    vaProblem.push({
      sProblem: sFile + " is missing; run concord remap to record the statement baseline"
    });
  }
  vaMarker.forEach(( aMarker ) => {
    asPresent.add( aMarker.sId );
    const sHashV2 = fsHash( aMarker, aModel.aRootRefs, maAssignedId );
    const aSaved = aLedger.statements[ aMarker.sId ];
    if( aSaved === undefined ){
      aNext.statements[ aMarker.sId ] = {
        hash: sHashV2, status: "active", algorithmVersion: 2
      };
      if( aRead.aLedger !== null ){
        vaProblem.push({ sPath: aMarker.sPath, nLine: aMarker.nLine,
          sProblem: "new specification #" + aMarker.sId
            + " has no recorded integrity hash; run concord remap" });
      }
      return;
    }
    if( aSaved.status === "retired" ){
      vaViolation.push({ sPath: aMarker.sPath, nLine: aMarker.nLine,
        sProblem: "retired specification id #" + aMarker.sId + " may not be reused" });
    }
    else if( aSaved.status !== "active" ){
      vaViolation.push({ sPath: aMarker.sPath, nLine: aMarker.nLine,
        sProblem: "invalid specification integrity record for #" + aMarker.sId });
    }
    else{
      const nAlgorithmVersion = bLedgerV1 ? 1
        : aSaved.algorithmVersion;
      const fsHashSavedAlgorithm = nAlgorithmVersion === 1
        ? fsHashVersion1 : fsHash;
      const vaHashCandidate = nAlgorithmVersion === 1
        ? [ fsHashVersion1( aMarker ),
          fsHashVersion1WhitespaceFallback( aMarker ) ]
        : [ fsHashSavedAlgorithm( aMarker, aModel.aRootRefs, maAssignedId ),
          fsHashVersion2WhitespaceFallback(
            aMarker, aModel.aRootRefs, maAssignedId
          ) ];
      if( nAlgorithmVersion === 2 ){
        const sRawSpan = faRawMarkerSpan( aMarker, aModel );
        if( sRawSpan !== null ){
          vaHashCandidate.push( ...faHashVersion2RawSpanCandidates(
            aMarker, aModel.aRootRefs, maAssignedId, sRawSpan
          ));
        }
      }
      const bHashMatches = vaHashCandidate.includes( aSaved.hash );
      if( !bHashMatches ){
        vaViolation.push({ sPath: aMarker.sPath, nLine: aMarker.nLine,
          sProblem: "immutable specification #" + aMarker.sId
            + " has changed; remove it and author a replacement with a new id" });
      }
      else if( bMigrateLegacy && nAlgorithmVersion === 1 ){
        aNext.statements[ aMarker.sId ] = {
          hash: sHashV2, status: "active", algorithmVersion: 2
        };
      }
    }
  });
  if( aRead.aLedger !== null ){
    Object.entries( aLedger.statements ).forEach(([ sId, aSaved ]) => {
      if( bMigrateLegacy && bLedgerV1 && aSaved?.status === "retired" ){
        aNext.statements[ sId ] = { ...aSaved, algorithmVersion: 1 };
      }
      else if( aSaved?.status === "active" && !asPresent.has( sId )){
        aNext.statements[ sId ] = {
          ...aSaved,
          ...( bMigrateLegacy && bLedgerV1
            ? { algorithmVersion: 1 } : {} ),
          status: "retired"
        };
        vaProblem.push({
          sProblem: "specification #" + sId
            + " was deleted; run concord remap to retain its retired hash"
        });
      }
    });
  }
  Object.keys( aNext.statements ).sort().forEach(( sId ) => {
    const aSaved = aNext.statements[ sId ];
    const nAlgorithmVersion = bLedgerV1 ? 1 : aSaved.algorithmVersion;
    if( aSaved.status !== "active" && aSaved.status !== "retired"
      || !/^[0-9a-f]{64}$/.test( aSaved.hash || "" )
      || ![ 1, 2 ].includes( nAlgorithmVersion )){
      vaViolation.push({ sProblem: "invalid specification integrity record for #" + sId });
    }
  });
  const bChanged = aRead.aLedger === null
    || JSON.stringify( aNext ) !== JSON.stringify( aLedger );
  return { ...aRead, aNext, vaProblem: vaProblem.concat( vaViolation ),
    vaViolation, bChanged, fsHash };
};

module.exports = {
  sFile,
  fsHash,
  fsHashVersion1,
  fsHashVersion1WhitespaceFallback,
  fsHashVersion2WhitespaceFallback,
  faHashVersion2RawSpanCandidates,
  faSpecificationIntegrity
};
