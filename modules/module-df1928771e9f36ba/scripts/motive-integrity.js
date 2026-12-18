"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );

const sFile = ".concord/motive-hashes.json";
const faEmpty = () => ({ version: 1, motives: {} });

const fsMotiveHash = ( aMarker ) => crypto.createHash( "sha256" )
  .update( JSON.stringify({ id: aMarker.sId, text: aMarker.sTextRaw }), "utf8" )
  .digest( "hex" );

// @implements s-motv02
// @implements s-motv03
// @implements s-motv04
// @implements s-mig033
// @implements s-mig034
// @implements s-motv06
// @implements s-motv07
// @implements s-moti03
// @implements s-moti04
// @implements s-moti06
// @implements s-moti07
// @implements s-moti01
// @implements s-v8c3m1
// @implements s-motv12
// @tested-by #ut-mvi001
// @tested-by #ut-mvi003
// #im-3c0f6e71
const faMotiveIntegrity = ( sDirRoot, aModel ) => {
  const sPath = path.join( sDirRoot, sFile );
  let aLedger = null;
  let sProblem = null;
  if( fs.existsSync( sPath )){
    try{
      aLedger = JSON.parse( fs.readFileSync( sPath, "utf8" ));
      if( aLedger?.version !== 1 || aLedger.motives === null
        || typeof aLedger.motives !== "object" || Array.isArray( aLedger.motives )){
        sProblem = "invalid motive-hashes.json schema";
        aLedger = null;
      }
    }
    catch( xError ){
      sProblem = "cannot read motive-hashes.json: " + xError.message;
    }
  }
  const bMissing = !fs.existsSync( sPath );
  const aBefore = aLedger || faEmpty();
  const aNext = JSON.parse( JSON.stringify( aBefore ));
  const vaProblem = [];
  const vaViolation = [];
  const maActive = new Map();
  aModel.vaMarker.filter(( aMarker ) => (
    aMarker.sType === "m" && aMarker.sId !== null && !aMarker.bMalformed
  )).forEach(( aMarker ) => {
    const va = maActive.get( aMarker.sId ) || [];
    va.push( aMarker );
    maActive.set( aMarker.sId, va );
  });
  const asPresent = new Set();
  maActive.forEach(( va, sId ) => {
    va.forEach(( aMarker ) => {
      asPresent.add( sId );
      if( va.length > 1 ){
        const aEntry = { sPath: aMarker.sPath, nLine: aMarker.nLine,
          sProblem: "duplicate motive id #" + sId };
        vaProblem.push( aEntry );
        vaViolation.push( aEntry );
        return;
      }
      const sHash = fsMotiveHash( aMarker );
      const aSaved = aBefore.motives[ sId ];
      if( aSaved === undefined ){
        aNext.motives[ sId ] = { hash: sHash, status: "active" };
        if( !bMissing ){
          vaProblem.push({ sPath: aMarker.sPath, nLine: aMarker.nLine,
            sProblem: "new motive #" + sId
              + " has no recorded integrity hash; run concord remap" });
        }
      }
      else if( aSaved.status === "retired" ){
        const aEntry = { sPath: aMarker.sPath, nLine: aMarker.nLine,
          sProblem: "retired motive id #" + sId + " may not be reused" };
        vaProblem.push( aEntry );
        vaViolation.push( aEntry );
      }
      else if( aSaved.status !== "active"
        || !/^[0-9a-f]{64}$/.test( aSaved.hash || "" )){
        const aEntry = { sPath: aMarker.sPath, nLine: aMarker.nLine,
          sProblem: "invalid motive integrity record for #" + sId };
        vaProblem.push( aEntry );
        vaViolation.push( aEntry );
      }
      else if( aSaved.hash !== sHash ){
        const aEntry = { sPath: aMarker.sPath, nLine: aMarker.nLine,
          sProblem: "immutable motive #" + sId
            + " has changed; preserve it and add a replacement motive with a new id" };
        vaProblem.push( aEntry );
        vaViolation.push( aEntry );
      }
    });
  });
  Object.entries( aBefore.motives ).forEach(([ sId, aSaved ]) => {
    if( aSaved?.status === "active" && !asPresent.has( sId )){
      aNext.motives[ sId ] = { ...aSaved, status: "retired" };
      vaProblem.push({ sProblem: "motive #" + sId
        + " was removed; run concord remap to retain its retired hash" });
    }
    else if( ![ "active", "retired" ].includes( aSaved?.status )
      || !/^[0-9a-f]{64}$/.test( aSaved?.hash || "" )){
      vaProblem.push({ sProblem: "invalid motive integrity record for #" + sId });
    }
  });
  ( aModel.aRootRefs?.vaList || [])
    .filter(( aList ) => aList.sReason === null )
    .forEach(( aList ) => aList.vaRef
      .filter(( aRef ) => aRef.sType === "m"
        && ( aRef.sStamp !== null || /@[0-9a-f]{7}$/.test( aRef.sRef )))
      .forEach(( aRef ) => vaProblem.push({
        sPath: aList.aMarker.sPath,
        nLine: aList.aMarker.nLine,
        sProblem: "motive reference #" + aRef.sId
          + " still has a legacy content hash; run concord migrate strip-motive-hashes"
      })));
  if( bMissing && maActive.size > 0 ){
    vaProblem.unshift({ sProblem: sFile
      + " is missing; run concord remap to record motive baselines" });
  }
  return {
    sPath, aLedger, aNext, sProblem, vaProblem, vaViolation,
    bChanged: bMissing || JSON.stringify( aNext ) !== JSON.stringify( aBefore )
  };
};

module.exports = { sFile, fsMotiveHash, faMotiveIntegrity };
