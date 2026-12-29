"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { fsPathCache } = require( "../../project-index/scripts/parse-cache.js" );

const fsDirtyPath = ( sRoot ) => path.join( fsPathCache( sRoot ), "dirty-worklist.json" );
const faEmpty = () => ({ nSchema: 1, vaPath: [], vaTag: [] });
const fbLegacyModuleNode = ( sValue ) => typeof sValue === "string"
  && /^module:module-[a-f0-9]{16}$/u.test( sValue );
const fbInternalModuleNode = ( sValue ) => typeof sValue === "string"
  && /^module:module-[a-z0-9-]+$/u.test( sValue );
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

const fzWriteDirty = ( sPath, aData ) => {
  const sTemp = sPath + "." + process.pid + "."
    + crypto.randomBytes( 5 ).toString( "hex" ) + ".tmp";
  try{
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sTemp, JSON.stringify( aData ) + "\n", { flag: "wx" });
    fs.renameSync( sTemp, sPath );
    return null;
  } catch( xError ){
    try{ fs.rmSync( sTemp, { force: true });} catch{}
    return xError.message;
  }
};

// @implements s-h5u2fz
// @implements s-t5w9qf
// @implements s-9d72c4
// @implements s-c3f8a1
// @implements s-7e4b2c
// #im-6c82e14a
// @tested-by #ut-d7k2pv
// @tested-by #ut-r6m1zn
// @tested-by #ut-2m8x6d
// @tested-by #ut-9x4c2m
// @tested-by #ut-4k7p2s
// @tested-by #ut-6m8r1v
// @tested-by #ut-7b2c4n
// @tested-by #ut-4t6v1q
const faReadDirty = ( sRoot ) => {
  try{
    const sPath = fsDirtyPath( sRoot );
    const aData = JSON.parse( fs.readFileSync( sPath, "utf8" ));
    const cRemovedLegacy = Array.isArray( aData?.vaTag )
      ? aData.vaTag.filter( fbLegacyModuleNode ).length : 0;
    const aCandidate = cRemovedLegacy > 0
      ? { ...aData, vaTag: aData.vaTag.filter(( sTag ) => !fbLegacyModuleNode( sTag )) }
      : aData;
    if( !fbValidDirty( aCandidate )){
      return { ...faEmpty(), sProblem: "dirty worklist is malformed or unsupported" };
    }
    const aNormalized = { nSchema: 1,
      vaPath: Array.from( new Set( aCandidate.vaPath )).sort(),
      vaTag: Array.from( new Set( aCandidate.vaTag )).sort() };
    if( cRemovedLegacy > 0 ){
      const sProblem = fzWriteDirty( sPath, aNormalized );
      if( sProblem ){
        return { ...faEmpty(), sProblem:
          `dirty worklist legacy entries could not be repaired: ${sProblem}` };
      }
    }
    return { ...aNormalized, sProblem: null,
      ...( cRemovedLegacy > 0 ? { cRemovedLegacy } : {}) };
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
  const vaTagValid = vaTag.filter(( sTag ) => !fbInternalModuleNode( sTag ));
  const aNext = {
    nSchema: 1,
    vaPath: Array.from( new Set([ ...aOld.vaPath, ...vaPath ])).sort(),
    vaTag: Array.from( new Set([ ...aOld.vaTag, ...vaTagValid ])).sort()
  };
  if( !fbValidDirty( aNext )){
    return { sProblem: "dirty worklist update contains malformed paths or tags",
      aDirty: aOld };
  }
  const sPath = fsDirtyPath( sRoot );
  const sProblem = fzWriteDirty( sPath, aNext );
  return { sProblem, aDirty: sProblem ? aOld : aNext,
    ...( !sProblem && aOld.cRemovedLegacy > 0
      ? { cRemovedLegacy: aOld.cRemovedLegacy } : {}) };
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
