"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { fsPathCache } = require( "../../project-index/scripts/parse-cache.js" );

const fsDirtyPath = ( sRoot ) => path.join( fsPathCache( sRoot ), "dirty-worklist.json" );
const faEmpty = () => ({ nSchema: 1, vaPath: [], vaTag: [] });
const fbValidDirty = ( aData ) => aData?.nSchema === 1
  && Array.isArray( aData.vaPath ) && aData.vaPath.every(( sPath ) => (
    typeof sPath === "string" && sPath !== "" && !path.posix.isAbsolute( sPath )
      && path.posix.normalize( sPath ) === sPath
      && sPath !== ".." && !sPath.startsWith( "../" )
  ))
  && Array.isArray( aData.vaTag ) && aData.vaTag.every(( sTag ) => (
    typeof sTag === "string"
      && /^#(?:m|s|g|i|p|d|im|ut|it)-[a-z0-9]{6,8}$/u.test( sTag )
  ));

// @implements s-h5u2fz
// @implements s-t5w9qf
// @implements s-f7n2ac
// #im-6c82e14a
// @tested-by #ut-d7k2pv
// @tested-by #ut-r6m1zn
// @tested-by #ut-2m8x6d
const faReadDirty = ( sRoot ) => {
  try{
    const aData = JSON.parse( fs.readFileSync( fsDirtyPath( sRoot ), "utf8" ));
    return fbValidDirty( aData )
      ? { nSchema: 1,
        vaPath: Array.from( new Set( aData.vaPath )).sort(),
        vaTag: Array.from( new Set( aData.vaTag )).sort(), sProblem: null }
      : { ...faEmpty(), sProblem: "dirty worklist is malformed or unsupported" };
  } catch( xError ){
    return xError.code === "ENOENT"
      ? { ...faEmpty(), sProblem: null }
      : { ...faEmpty(), sProblem: `dirty worklist cannot be read: ${xError.message}` };
  }
};

// @implements s-a9c4bw
// #im-e2d7c1fa
// @tested-by #ut-a5r8q3
// @tested-by #ut-7p3v9c
const faAddDirty = ( sRoot, { vaPath = [], vaTag = [] } = {}) => {
  const aOld = faReadDirty( sRoot );
  if( aOld.sProblem ){ return { sProblem: aOld.sProblem, aDirty: aOld }; }
  const aNext = {
    nSchema: 1,
    vaPath: Array.from( new Set([ ...aOld.vaPath, ...vaPath ])).sort(),
    vaTag: Array.from( new Set([ ...aOld.vaTag, ...vaTag ])).sort()
  };
  const sPath = fsDirtyPath( sRoot );
  const sTemp = sPath + "." + process.pid + "."
    + crypto.randomBytes( 5 ).toString( "hex" ) + ".tmp";
  try{
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sTemp, JSON.stringify( aNext ) + "\n", { flag: "wx" });
    fs.renameSync( sTemp, sPath );
    return { sProblem: null, aDirty: aNext };
  } catch( xError ){
    try{ fs.rmSync( sTemp, { force: true });} catch{}
    return { sProblem: xError.message, aDirty: aOld };
  }
};

// @implements s-q5f9da
// @implements s-x8c3qf
// #im-54a3c187
// @tested-by #ut-k2w5n9
// @tested-by #ut-w7k2p9
const fClearDirty = ( sRoot ) => {
  try{ fs.rmSync( fsDirtyPath( sRoot ), { force: true }); return null; }
  catch( xError ){ return xError.message; }
};

module.exports = { faReadDirty, faAddDirty, fClearDirty, fsDirtyPath };
