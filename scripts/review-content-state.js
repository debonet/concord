"use strict";

const childProcess = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );

const sStateDir = ".concord/content-reviews";
const asVerdict = new Set([
  "adequate", "needs-splitting", "needs-context", "human-clarification", "unclear"
]);
const reReviewId = /^content-[a-f0-9]{16}$/;

// @implements s-hdzg7h
// #im-2353a138
// @tested-by #it-f1anv3
// @tested-by #ut-00iyo9
const fsClaimStorePath = ( sDirRoot ) => {
  if( !fs.existsSync( path.join( sDirRoot, ".git" ))){
    return path.join( sDirRoot, "tmp", "concord-content-review-claims.json" );
  }
  try {
    const sGitCommon = childProcess.execFileSync(
      "git", [ "rev-parse", "--git-common-dir" ], { cwd: sDirRoot, encoding: "utf8" }
    ).trim();
    const sCommonRoot = path.dirname( path.resolve( sDirRoot, sGitCommon ));
    return path.join( sCommonRoot, "tmp", "concord-content-review-claims.json" );
  } catch( e ){
    return path.join( sDirRoot, "tmp", "concord-content-review-claims.json" );
  }
};

// @implements s-cvhrd8
// #im-0d1b0928
// @tested-by #it-2qgove
// @tested-by #ut-i2lt06
const faReadClaims = ( sPath ) => {
  if( !fs.existsSync( sPath )){ return {}; }
  const aClaims = JSON.parse( fs.readFileSync( sPath, "utf8" ));
  if( aClaims === null || typeof aClaims !== "object" || Array.isArray( aClaims )
    || Object.values( aClaims ).some(( sStamp ) => typeof sStamp !== "string"
      || Number.isNaN( Date.parse( sStamp )))){
    throw new Error( "claim queue has an invalid format" );
  }
  return aClaims;
};

const fzWithClaimLock = ( sPath, fAction ) => {
  const sLock = sPath + ".lock";
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  let bLocked = false;
  for( let nTry = 0; nTry < 200; nTry++ ){
    try { fs.mkdirSync( sLock ); bLocked = true; break; }
    catch( e ){
      if( e.code !== "EEXIST" ){ throw e; }
      Atomics.wait( new Int32Array( new SharedArrayBuffer( 4 )), 0, 0, 10 );
    }
  }
  if( !bLocked ){ throw new Error( "timed out waiting for the shared claim queue lock" ); }
  try { return fAction(); }
  finally { fs.rmdirSync( sLock ); }
};

const fzWriteClaims = ( sPath, aClaims ) => {
  const sTempPath = sPath + ".tmp-" + process.pid;
  fs.writeFileSync( sTempPath, JSON.stringify( aClaims, null, 2 ) + "\n" );
  fs.renameSync( sTempPath, sPath );
};

// @implements s-cvhrd8
// #im-8fbf7ca5
// @tested-by #it-2qgove
// @tested-by #ut-9p6lyt
const fzReadRecords = ( sDirRoot ) => {
  const sDir = path.join( sDirRoot, sStateDir );
  if( !fs.existsSync( sDir )){ return { sProblem: null, maRecord: new Map() }; }
  let vsFile;
  try { vsFile = fs.readdirSync( sDir ); }
  catch( e ){ return { sProblem: `${sStateDir} could not be read: ${e.message}` }; }
  const maRecord = new Map();
  for( const sFile of vsFile.filter(( sName ) => sName.endsWith( ".json" )).sort() ){
    const sPath = path.join( sDir, sFile );
    let aRecord;
    try { aRecord = JSON.parse( fs.readFileSync( sPath, "utf8" )); }
    catch( e ){ return { sProblem: `${sStateDir}/${sFile} is not valid JSON: ${e.message}` }; }
    if( aRecord === null || aRecord.version !== 1 || !reReviewId.test( aRecord.id )
      || !asVerdict.has( aRecord.verdict ) || typeof aRecord.content_hash !== "string"
      || typeof aRecord.note !== "string" || typeof aRecord.reviewed_at !== "string" ){
      return { sProblem: `${sStateDir}/${sFile} has an invalid format` };
    }
    maRecord.set( aRecord.id, aRecord );
  }
  return { sProblem: null, maRecord };
};

const faOpenCandidates = ( vaCandidate, maRecord ) => vaCandidate.filter(( aCandidate ) => {
  const aRecord = maRecord.get( aCandidate.id );
  return aRecord === undefined || aRecord.content_hash !== aCandidate.content_hash;
});

module.exports = {
  fsClaimStorePath, faReadClaims, fzWithClaimLock, fzWriteClaims,
  fzReadRecords, faOpenCandidates, asVerdict, reReviewId, sStateDir
};
