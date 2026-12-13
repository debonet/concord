"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sLedger = ".concord/link-refinements.json";

// @implements s-qz1b03
// #im-be165d2c
// @tested-by #it-i6gi9h
// @tested-by #ut-vi45n3
const faLegacyLedger = ( sPathLegacy ) => {
  if( !fs.existsSync( sPathLegacy )){ return [] ;}
  let aData;
  try { aData = JSON.parse( fs.readFileSync( sPathLegacy, "utf8" )); }
  catch( e ){
    throw new Error( `${sLedger} is not valid JSON: ${e.message}` );
  }
  if( aData === null || typeof aData !== "object"
    || !Array.isArray( aData.vaReviewed )
    || aData.vaReviewed.some(( aEntry ) => (
      aEntry === null || typeof aEntry !== "object"
      || typeof aEntry.sReviewId !== "string"
      || aEntry.sDecision !== "keep"
    ))
  ){
    throw new Error( `${sLedger} has an invalid shape` );
  }
  return aData.vaReviewed;
};

// @implements s-h1vvdj
// #im-9c78f856
// @tested-by #it-zz862h
// @tested-by #ut-atji42
const faReviewRecords = ( sDirRecords ) => {
  const vaReviewed = [];
  if( !fs.existsSync( sDirRecords )){ return vaReviewed;}
  if( !fs.statSync( sDirRecords ).isDirectory()){
    throw new Error( ".concord/link-refinements is not a directory" );
  }
  for( const sName of fs.readdirSync( sDirRecords ).sort()){
    if( !sName.endsWith( ".json" )){ continue;}
    const sReviewId = sName.slice( 0, -5 );
    let aEntry;
    try {
      aEntry = JSON.parse( fs.readFileSync(
        path.join( sDirRecords, sName ), "utf8"
      ));
    }
    catch( e ){
      throw new Error(
        `.concord/link-refinements/${sName} is not valid JSON: ${e.message}`
      );
    }
    if( !/^link-[0-9a-f]{16}$/.test( sReviewId )
      || aEntry === null || typeof aEntry !== "object"
      || aEntry.sReviewId !== sReviewId || aEntry.sDecision !== "keep"
    ){
      throw new Error( `.concord/link-refinements/${sName} has an invalid shape` );
    }
    vaReviewed.push( aEntry );
  }
  return vaReviewed;
};

const faLedger = ( sDirRoot ) => {
  const sPathLegacy = path.join( sDirRoot, sLedger );
  const sDirRecords = path.join( sDirRoot, ".concord", "link-refinements" );
  const vaReviewed = faLegacyLedger( sPathLegacy )
    .concat( faReviewRecords( sDirRecords ));
  return { sPathLegacy, sDirRecords,
    vaReviewed: Array.from(
      new Map( vaReviewed.map(( a ) => [ a.sReviewId, a ])).values()
    ) };
};

// @implements s-9vftkh
// @implements s-5ti78o
// #im-b8050489
// @tested-by #it-i6gi9h
// @tested-by #ut-40djn9
// @tested-by #it-mgizs0
// @tested-by #it-xmv1va
// @tested-by #it-nzztwy
const fWriteReviewed = ( aLedger, sReviewId ) => {
  fs.mkdirSync( aLedger.sDirRecords, { recursive: true });
  const sPath = path.join( aLedger.sDirRecords, sReviewId + ".json" );
  const sText = JSON.stringify({ sReviewId, sDecision: "keep" }, null, 2 ) + "\n";
  if( fs.existsSync( sPath )){
    if( fs.readFileSync( sPath, "utf8" ) === sText ){ return;}
    throw new Error( `.concord/link-refinements/${sReviewId}.json conflicts` );
  }
  const sTemp = sPath + "." + process.pid + ".tmp";
  fs.writeFileSync( sTemp, sText, { flag: "wx" });
  try { fs.renameSync( sTemp, sPath ); }
  catch( e ){
    if( e.code === "EEXIST" || e.code === "ENOTEMPTY" ){
      fs.rmSync( sTemp, { force: true });
      if( fs.readFileSync( sPath, "utf8" ) === sText ){ return;}
    }
    throw e;
  }
};

// @implements s-gzhcws
// @implements s-kqibdr
// #im-0ba74d99
// @tested-by #ut-bx47nf
const faReviewLedgerState = ( vaCandidateAll, vaReviewed ) => {
  const asCurrent = new Set();
  const asReviewedIds = new Set( vaReviewed.map(( aEntry ) => aEntry.sReviewId ));
  const asReviewed = new Set();
  for( const aCandidate of vaCandidateAll ){
    asCurrent.add( aCandidate.sReviewId );
    asCurrent.add( aCandidate.sLegacyReviewId );
    if( asReviewedIds.has( aCandidate.sReviewId )
      || asReviewedIds.has( aCandidate.sLegacyReviewId )){
      asReviewed.add( aCandidate.sReviewId );
    }
  }
  return {
    asReviewed,
    vaStale: vaReviewed.filter(( aEntry ) => !asCurrent.has( aEntry.sReviewId ))
  };
};

// @implements s-ggr18u
// @tested-by #ut-4d1z2t
// #im-34842924
const faMarkCandidate = (
  vaCandidateAll, sReviewId, aLedger, asReviewed, bRecord = true
) => {
  const aCandidate = vaCandidateAll.find(( aEntry ) => (
    aEntry.sReviewId === sReviewId || aEntry.sLegacyReviewId === sReviewId
  ));
  if( aCandidate === undefined ){
    return { aCandidate: null,
      sProblem: `no current candidate ${sReviewId}` };
  }
  if( !aCandidate.bFileWide || aCandidate.sReason !== null ){
    const sRelationship = aCandidate.sKind === "tested-by"
      ? "an invalid tested-by" : "an invalid or scoped";
    return { aCandidate: null,
      sProblem: `cannot keep ${sRelationship} relationship; correct or remove it first` };
  }
  if( bRecord && !asReviewed.has( aCandidate.sReviewId )){
    fWriteReviewed( aLedger, aCandidate.sReviewId );
  }
  return { aCandidate, sProblem: null };
};

module.exports = {
  faLegacyLedger, faReviewRecords, faLedger, fWriteReviewed,
  faReviewLedgerState, faMarkCandidate
};
