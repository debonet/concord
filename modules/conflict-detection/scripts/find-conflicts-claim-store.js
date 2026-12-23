"use strict";

const childProcess = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );

// @implements s-ogk3jb
// @tested-by #ut-uzpoa9
// @tested-by #ut-rw3dov
// #im-07c442aa
const fsClaimStorePath = ( sDirRoot ) => {
  if( !fs.existsSync( path.join( sDirRoot, ".git" ))){
    return path.join( sDirRoot, "tmp", "concord-spec-conflict-claims.json" );
  }
  try {
    const sGitCommon = childProcess.execFileSync(
      "git", [ "rev-parse", "--git-common-dir" ], { cwd: sDirRoot, encoding: "utf8" }
    ).trim();
    const sCommonRoot = path.dirname( path.resolve( sDirRoot, sGitCommon ));
    return path.join( sCommonRoot, "tmp", "concord-spec-conflict-claims.json" );
  } catch( e ){
    return path.join( sDirRoot, "tmp", "concord-spec-conflict-claims.json" );
  }
};

const faReadClaims = ( sPath ) => {
  if( !fs.existsSync( sPath )){ return {} ;}
  const aClaims = JSON.parse( fs.readFileSync( sPath, "utf8" ));
  if( aClaims === null || typeof aClaims !== "object" || Array.isArray( aClaims )
    || Object.values( aClaims ).some(( sStamp ) => typeof sStamp !== "string" || Number.isNaN( Date.parse( sStamp )))){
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

module.exports = { fsClaimStorePath, faReadClaims, fzWithClaimLock, fzWriteClaims };
