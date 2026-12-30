"use strict";

// @implements s-rhsw7w
// @implements s-5pc144
// @implements s-1vo1o0
// @implements s-yiljpl
// @implements s-547d6f
// @implements s-r8azd8
// @implements s-j5wqsw
// @implements s-t9nvvu
// @implements s-u8d2zf
// @implements s-2co0nv
// @implements s-jeesk8
// @implements s-tn5m8r
// @implements s-0vexf4
// @tested-by #ut-5cgqus
// @tested-by #ut-22sfob
// @tested-by #ut-w2scqy
// @tested-by #ut-zzkhnn
// @tested-by #ut-0169on
// @tested-by #ut-88hdin
// @tested-by #ut-iiejiy
// @tested-by #ut-vbogjm
// @tested-by #ut-y9x5sa
// @tested-by #ut-k7p3d1
// @tested-by #ut-a3q9v6
// @tested-by #ut-m8k2c5
// #im-f51f6108

const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );

const nSchema = 1;
const fsPathCheckpoint = ( sRoot, sCheck ) => path.join(
  sRoot, "tmp", "concord", "evidence", sCheck + ".json"
);
const fsDigest = ( x ) => crypto.createHash( "sha256" )
  .update( typeof x === "string" ? x : JSON.stringify( x )).digest( "hex" );
const fsPosix = ( s ) => s.replace( /\\/g, "/" );
const fsInputDigest = ( sPath, xBytes ) => {
  const sText = Buffer.isBuffer( xBytes ) ? xBytes.toString( "utf8" ) : xBytes;
  const sName = path.posix.basename( fsPosix( sPath ));
  if( ![ "package.json", "package-lock.json", "npm-shrinkwrap.json" ]
    .includes( sName )){
    return fsDigest( xBytes );
  }
  try{
    const aPackage = JSON.parse( sText );
    delete aPackage.version;
    if( aPackage.packages?.[ "" ] ){
      delete aPackage.packages[ "" ].version;
    }
    return fsDigest( JSON.stringify( aPackage ));
  } catch{ return fsDigest( xBytes ); }
};

const faGit = ( sRoot, vsArg ) => {
  const a = spawnSync( "git", vsArg, { cwd: sRoot, encoding: "utf8",
    stdio: [ "ignore", "pipe", "ignore" ] });
  return a.status === 0 ? a.stdout : null;
};

const faGitState = ( sRoot ) => {
  const sTree = faGit( sRoot, [ "rev-parse", "HEAD^{tree}" ] )?.trim();
  const sStatus = faGit( sRoot, [ "status", "--porcelain=v1", "--untracked-files=all" ] );
  return sTree && sStatus !== null ? { sTree, sStatus } : null;
};

const fvsChangedPaths = ( sRoot, sTree ) => {
  const sDiff = faGit( sRoot, [ "diff", "--name-only", "--no-renames", sTree, "--" ] );
  const sUntracked = faGit( sRoot, [ "ls-files", "--others", "--exclude-standard" ] );
  if( sDiff === null || sUntracked === null ){ return null; }
  const vsPath = [ sDiff, sUntracked ].flatMap(( s ) => (
    s.split( /\r?\n/u ).filter( Boolean ).map( fsPosix )
  ));
  return Array.from( new Set( vsPath )).sort();
};

const faInputIdentity = ( sRoot, aInput ) => {
  const sPath = fsPosix( aInput.sPath );
  try{
    const aStat = fs.statSync( path.join( sRoot, sPath ), { bigint: true } );
    return { sPath, sKind: aInput.sKind || "artifact",
      sHash: aInput.sHash || fsInputDigest( sPath, aInput.sText
        ?? fs.readFileSync( path.join( sRoot, sPath ))),
      nSize: aStat.size.toString(), sMtimeNs: aStat.mtimeNs.toString(),
      vaArtifact: aInput.vaArtifact || [] };
  } catch{
    return { sPath, sKind: aInput.sKind || "artifact", sHash: "<missing>",
      nSize: null, sMtimeNs: null, vaArtifact: aInput.vaArtifact || [] };
  }
};

const fbPathUnderRoot = ( sPath, sRoot ) => {
  const sCleanRoot = fsPosix( sRoot || "." ).replace( /\/$/u, "" );
  if( sCleanRoot === "" || sCleanRoot === "." ){ return true; }
  const sPrefix = sCleanRoot.split( "*", 1 )[ 0 ].replace( /\/$/u, "" );
  return sPath === sPrefix || sPath.startsWith( sPrefix + "/" );
};
const fbInputRoot = ( sPath, vaRoot = [] ) => vaRoot.some(( xRoot ) => (
  fbPathUnderRoot( sPath, typeof xRoot === "string" ? xRoot : xRoot.path )
));

const faCheckpointRead = ( sRoot, sCheck ) => {
  try{
    const aRecord = JSON.parse( fs.readFileSync(
      fsPathCheckpoint( sRoot, sCheck ), "utf8"
    ));
    return aRecord?.nSchema === nSchema && aRecord.sCheck === sCheck
      && aRecord.sResult === "pass" && typeof aRecord.sId === "string"
      && Array.isArray( aRecord.vaInput ) ? aRecord : null;
  } catch{ return null; }
};

const fzWriteCheckpoint = ( sRoot, sCheck, aValue ) => {
  if( aValue.sResult !== undefined && aValue.sResult !== "pass" ){ return null; }
  const sPath = fsPathCheckpoint( sRoot, sCheck );
  const aGit = faGitState( sRoot );
  const aRecord = { nSchema, sCheck, sResult: "pass",
    sId: crypto.randomUUID(), sPredecessor: faCheckpointRead( sRoot, sCheck )?.sId || null,
    sGitTree: aGit?.sTree || null, sGitStatus: aGit?.sStatus || null,
    sPolicy: aValue.sPolicy, sRevision: aValue.sRevision || null,
    vaRoot: aValue.vaRoot || [],
    vaInput: ( aValue.vaInput || []).map(( aInput ) => faInputIdentity( sRoot, aInput )),
    vaArtifact: aValue.vaArtifact || [], aEvidence: aValue.aEvidence || null,
    sCompletedAt: new Date().toISOString() };
  const sTemp = sPath + "." + process.pid + ".tmp";
  try{
    fs.mkdirSync( path.dirname( sPath ), { recursive: true } );
    fs.writeFileSync( sTemp, JSON.stringify( aRecord ) + "\n" );
    fs.renameSync( sTemp, sPath );
    return aRecord;
  } catch{
    try{ fs.rmSync( sTemp, { force: true } ); } catch{}
    return null;
  }
};

const faCheckFreshness = ( sRoot, sCheck, sPolicy, aOptions = {} ) => {
  const aPrevious = faCheckpointRead( sRoot, sCheck );
  if( !aPrevious ){ return { bReusable: false, vaChangedPath: [],
    sReason: "no compatible successful checkpoint" }; }
  if( aPrevious.sPolicy !== sPolicy ){
    return { bReusable: false, aPrevious, vaChangedPath: [],
      sReason: "check policy or runner fingerprint changed" };
  }
  const aGit = faGitState( sRoot );
  if( !aGit ){ return { bReusable: false, aPrevious, vaChangedPath: [],
    sReason: "Git state is unavailable" }; }
  const vaChanged = fvsChangedPaths( sRoot, aPrevious.sGitTree );
  if( vaChanged === null ){ return { bReusable: false, aPrevious,
    vaChangedPath: [], sReason: "Git changed paths are unavailable" }; }
  const maInput = new Map( aPrevious.vaInput.map(( a ) => [ a.sPath, a ]) );
  const fbPotentialInput = aOptions.fbPotentialInput || (( sPath ) => (
    fbInputRoot( sPath, aPrevious.vaRoot || [])
  ));
  const vaCandidate = vaChanged.filter(( sPath ) => maInput.has( sPath )
    || fbPotentialInput( sPath ));
  const vaChangedPath = [];
  for( const sPath of vaCandidate ){
    const aOld = maInput.get( sPath );
    if( !aOld ){
      if( !fs.existsSync( path.join( sRoot, sPath ))){ continue; }
      vaChangedPath.push( sPath );
      continue;
    }
    let aStat = null;
    try{ aStat = fs.statSync( path.join( sRoot, sPath ), { bigint: true } ); }
    catch{}
    if( !aStat ){
      if( aOld.sHash !== "<missing>" ){ vaChangedPath.push( sPath ); }
      continue;
    }
    if( aOld.nSize === aStat.size.toString()
      && aOld.sMtimeNs === aStat.mtimeNs.toString()
    ){ continue; }
    let sHash = null;
    try{ sHash = fsInputDigest( sPath,
      fs.readFileSync( path.join( sRoot, sPath ))); }
    catch{}
    if( sHash !== aOld.sHash ){ vaChangedPath.push( sPath ); }
  }
  const sInputSet = fsDigest( aPrevious.vaInput.map(( a ) => a.sPath ).sort() );
  return { bReusable: vaChangedPath.length === 0, aPrevious,
    vaChangedPath: Array.from( new Set( vaChangedPath )).sort(),
    sInputSet, sReason: vaChangedPath.length
      ? "relevant inputs changed" : null,
    sGitTree: aGit.sTree, sGitStatus: aGit.sStatus };
};

module.exports = { fsPathCheckpoint, fsDigest, fsInputDigest, fbPathUnderRoot,
  fbInputRoot, faGitState, faInputIdentity,
  faCheckpointRead, faCheckFreshness, fzWriteCheckpoint };
