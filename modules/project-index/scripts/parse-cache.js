"use strict";

const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const v8 = require( "v8" );
const { faParserModuleBytes } = require( "./parser-module-inventory.js" );

const nCacheVersion = 6;

const fsDigest = ( xData ) => crypto.createHash( "sha256" )
  .update( xData )
  .digest( "hex" );

// @implements s-3x7v9p
// @implements s-5h9q2w
// @tested-by #ut-q9v8x2
// @tested-by #ut-kw8ndb
// #im-b147b4de
const fsFingerprintParser = ( aConfig ) => {
  const aModuleBytes = aConfig.aParserModuleBytes
    || faParserModuleBytes( aConfig.sDirRoot || process.cwd());
  const aHash = crypto.createHash( "sha256" )
    .update( process.version )
    .update( "\0" )
    .update( JSON.stringify( aConfig ))
    .update( "\0" )
    .update( String( aModuleBytes.length ))
    .update( "\0" );

  aModuleBytes.forEach(( xModuleBytes ) => {
    const aBytes = Buffer.isBuffer( xModuleBytes )
      ? xModuleBytes : Buffer.from( xModuleBytes );
    aHash.update( String( aBytes.length )).update( "\0" ).update( aBytes );
  });

  return aHash.digest( "hex" );
};

const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

const fsSidecarContextDigest = ( aFile ) => fsDigest( JSON.stringify([
  aFile.bSide || false,
  aFile.sPathSidecar || null,
  aFile.sTextSidecar || null,
  aFile.sTextTarget || null,
  aFile.vaOverlayDirective || null,
  aFile.vnLineMap || null
]));

const faParseInput = ( aFile ) => ({
  sPath: aFile.sPath,
  sText: aFile.sText,
  bSide: aFile.bSide,
  sPathSidecar: aFile.sPathSidecar,
  sTextSidecar: aFile.sTextSidecar,
  sTextTarget: aFile.sTextTarget,
  vaOverlayDirective: aFile.vaOverlayDirective,
  vnLineMap: aFile.vnLineMap
});

// @implements s-lxo4qe
// @implements s-bnd024
// #im-b5cfad14
// @tested-by #ut-89p0t6
// @tested-by #ut-c0wefa
const fsPathCache = ( sDirRoot ) => {
  const sDirGit = path.join( sDirRoot, ".git" );
  try{
    if( fs.statSync( sDirGit ).isDirectory()){
      fs.accessSync( sDirGit, fs.constants.W_OK );
      return path.join( sDirGit, "concord", "cache" );
    }
  }
  catch( xError ){}
  return path.join( sDirRoot, "tmp", "concord", "cache" );
};

// @implements s-nl7dsj
// @implements s-55c4ab
// @implements s-b80636
// @implements s-rm0019
// @implements s-cs7m2n
// @implements s-aq5j0m
// @implements s-yr6v2k
// @implements s-u3j6cn
// @tested-by #it-ce4f0q
// @tested-by #it-7l2qvc
// @tested-by #ut-svb891
// @tested-by #ut-m3rd2x
// @tested-by #ut-v6k3p9
// @tested-by #ut-q8m2v6
// #im-4e333b32
const fClearParseCache = ( sDirRoot ) => {
  const sDirGit = path.join( sDirRoot, ".git" );
  let bGitDirectory = false;
  try{ bGitDirectory = fs.statSync( sDirGit ).isDirectory();}
  catch( xError ){}
  const vsPathCache = [
    ...( bGitDirectory
      ? [ path.join( sDirGit, "concord", "cache" ) ] : [] ),
    path.join( sDirRoot, "tmp", "concord", "cache" )
  ];
  vsPathCache.forEach(( sPath ) => fs.rmSync(
    sPath, { recursive: true, force: true }
  ));
};

const fClearCache = ( sDirRoot ) => {
  fClearParseCache( sDirRoot );
  fs.rmSync( path.join( sDirRoot, "tmp", "concord", "evidence" ), {
    recursive: true, force: true
  });
  fs.rmSync( path.join( sDirRoot, "tmp", "spec-coverage" ), {
    recursive: true, force: true
  });
};

// @implements s-bnd020
// @implements s-bnd024
// @tested-by #ut-353fio
// @tested-by #ut-b4k7nx
// #im-1dfc2e20
const fInvalidateCachedFiles = ( sDirRoot, vsPath ) => {
  const sDirGit = path.join( sDirRoot, ".git" );
  let bGitDirectory = false;
  try{ bGitDirectory = fs.statSync( sDirGit ).isDirectory();} catch{}
  const vsCacheRoot = [
    ...( bGitDirectory ? [ path.join( sDirGit, "concord", "cache" ) ] : [] ),
    path.join( sDirRoot, "tmp", "concord", "cache" )
  ];
  const vsInput = new Set();
  for( const sPath of vsPath ){
    const sClean = fsPosix( sPath );
    vsInput.add( sClean );
    vsInput.add( sClean.endsWith( ".concord" )
      ? sClean.slice( 0, -".concord".length ) : sClean + ".concord" );
  }
  for( const sCacheRoot of vsCacheRoot ){
    if( !fs.existsSync( sCacheRoot )){ continue; }
    try{ fs.accessSync( sCacheRoot, fs.constants.W_OK );}
    catch{ continue; }
    for( const aFingerprint of fs.readdirSync( sCacheRoot, { withFileTypes: true } )){
      if( !aFingerprint.isDirectory() ){ continue; }
      for( const sInput of vsInput ){
        for( const sKind of [ "spec", "test", "code", "source-text" ] ){
          fs.rmSync( path.join( sCacheRoot, aFingerprint.name,
            fsDigest( sKind + "\0" + sInput ) + ".bin" ), { force: true });
        }
      }
    }
  }
};

const fsPathEntry = ( sPathCache, sFingerprint, sKind, sKey ) => path.join(
  sPathCache,
  sFingerprint,
  fsDigest( sKind + "\0" + sKey ) + ".bin"
);

const fxReadEntry = ( sPath, sFingerprint, sKind, sKey ) => {
  try{
    const aEntryData = fs.readFileSync( sPath );
    const nHeader = aEntryData.indexOf( 10 );
    if( nHeader < 0 ){ return null;}
    const asHeader = aEntryData.toString( "utf8", 0, nHeader ).split( ":" );
    const yEntry = aEntryData.subarray( nHeader + 1 );
    if( asHeader.length !== 4
      || asHeader[ 0 ] !== String( nCacheVersion )
      || asHeader[ 1 ] !== sFingerprint
      || asHeader[ 2 ] !== sKind
      || fsDigest( yEntry ) !== asHeader[ 3 ]
    ){
      return null;
    }
    const aEntry = v8.deserialize( yEntry );
    return aEntry !== null
      && aEntry.nVersion === nCacheVersion
      && aEntry.sFingerprint === sFingerprint
      && aEntry.sKind === sKind
      && aEntry.sKey === sKey
      ? aEntry
      : null;
  }
  catch( xError ){
    return null;
  }
};

// @implements s-opw47h
// @implements s-t8c4vn
// #im-d61d371d
// @tested-by #ut-iuk1j5
const fWriteEntry = (
  sPathCache, sFingerprint, sKind, sKey, aValue
) => {
  let sPathTemp = null;
  try{
    const sPath = fsPathEntry( sPathCache, sFingerprint, sKind, sKey );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    sPathTemp = sPath + "." + process.pid + "."
      + crypto.randomBytes( 8 ).toString( "hex" ) + ".tmp";
    const yEntry = v8.serialize({
      nVersion: nCacheVersion,
      sFingerprint,
      sKind,
      sKey,
      ...aValue
    });
    const aHeader = Buffer.from(
      `${nCacheVersion}:${sFingerprint}:${sKind}:${fsDigest( yEntry )}\n`,
      "utf8"
    );
    fs.writeFileSync( sPathTemp, Buffer.concat([ aHeader, yEntry ]), {
      flag: "wx"
    });
    fs.renameSync( sPathTemp, sPath );
    sPathTemp = null;
  }
  catch( xError ){}
  finally{
    if( sPathTemp !== null ){
      try{ fs.rmSync( sPathTemp, { force: true });}
      catch( xError ){}
    }
  }
};

class ParseCache {
  constructor( sDirRoot, sFingerprint ){
    this.sPath = fsPathCache( sDirRoot );
    this.sFingerprint = sFingerprint;
  }

// @implements s-5fqoo5
// @implements s-ies8q2
// @implements s-7wq05d
// @implements s-etnggy
// @implements s-0vnzcm
// @implements s-ns75aa
// @implements s-abnt7s
// @implements s-7tvl91
// @implements s-gb47zx
// @implements s-q3feba
// @implements s-mc9anz
// @implements s-t8c4vn
// #im-4ae01c7f
// @tested-by #it-2sgt3m
// @tested-by #it-txteao
// @tested-by #it-0ggavu
// @tested-by #it-vx9hff
// @tested-by #ut-p9mmmr
// @tested-by #ut-v6m2nk
// @tested-by #ut-flztd1
// @tested-by #ut-j5zioj
// @tested-by #ut-adfeda
  fxParse( sKind, aFile, fxParse ){
    const sKey = fsPosix( aFile.sPath );
    const sPathEntry = fsPathEntry( this.sPath, this.sFingerprint, sKind, sKey );
    const aCached = fxReadEntry(
      sPathEntry, this.sFingerprint, sKind, sKey
    );
    const bMetadataMatch = aCached !== null
      && aCached.nSize === aFile.nSize
      && aCached.sMtimeNs === aFile.sMtimeNs
      && aCached.sSidecarContextDigest === fsSidecarContextDigest( aFile );
    if( bMetadataMatch ){
      return aCached.xValue;
    }
    const aInput = faParseInput( aFile );
    const xValue = fxParse( aInput );
    fWriteEntry( this.sPath, this.sFingerprint, sKind, sKey, {
      nSize: aFile.nSize,
      sMtimeNs: aFile.sMtimeNs,
      sSidecarContextDigest: fsSidecarContextDigest( aFile ),
      sContentDigest: fsDigest( aInput.sText ),
      xValue
    });
    return xValue;
  }

  // @implements s-5cd458
  // @implements s-e9df70
  // @implements s-3a22d5
  // @implements s-2541a9
  // #im-2e83307d
  // @tested-by #ut-7fpanf
  fsText( sPath, nSize, sMtimeNs, fxRead ){
    const sKey = fsPosix( sPath );
    const aCached = fxReadEntry(
      fsPathEntry( this.sPath, this.sFingerprint, "source-text", sKey ),
      this.sFingerprint, "source-text", sKey
    );
    if( aCached !== null
      && aCached.nSize === String( nSize )
      && aCached.sMtimeNs === String( sMtimeNs )
      && typeof aCached.xValue === "string"
    ){
      return aCached.xValue;
    }
    const sText = fxRead();
    fWriteEntry( this.sPath, this.sFingerprint, "source-text", sKey, {
      nSize: String( nSize ),
      sMtimeNs: String( sMtimeNs ),
      xValue: sText
    });
    return sText;
  }

// @implements s-zhg7ac
// #im-f08e1200
// @tested-by #ut-y9byw1
// @tested-by #it-vx9hff
  fsHash( sText, fsHash ){
    const sInputDigest = fsDigest( sText );
    const aCached = fxReadEntry(
      fsPathEntry( this.sPath, this.sFingerprint, "hash", sInputDigest ),
      this.sFingerprint, "hash", sInputDigest
    );
    if( aCached !== null && typeof aCached.xValue === "string" ){
      return aCached.xValue;
    }
    const sHash = fsHash( sText );
    fWriteEntry(
      this.sPath, this.sFingerprint, "hash", sInputDigest, { xValue: sHash }
    );
    return sHash;
  }

// @implements s-9mxl0a
// #im-2039cacd
// @tested-by #ut-p3k7qw
  fInvalidateFile( sPath ){
    const vsPath = [ fsPosix( sPath ) ];
    if( sPath.endsWith( ".concord" )){
      vsPath.push( fsPosix( sPath.slice( 0, -".concord".length )));
    }
    else{
      vsPath.push( fsPosix( sPath + ".concord" ));
    }
    for( const sPathInput of new Set( vsPath )){
      for( const sKind of [ "spec", "test", "code", "source-text" ]){
        const sPathEntry = fsPathEntry(
          this.sPath, this.sFingerprint, sKind, sPathInput
        );
        fs.rmSync( sPathEntry, { force: true });
      }
    }
  }

  fSave(){}
}

// @implements s-3uvhjm
// @tested-by #ut-3s16kw
// #im-f56dd99c
module.exports = { ParseCache, fClearCache, fClearParseCache,
  fInvalidateCachedFiles, fsFingerprintParser, fsPathCache };
