"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fnPrefixMatched, configStore } = require( "./concord-config.js" );
const fCreateBash = require( "./languages/bash.js" );
const { fbNodeSourcePath } = require( "./spec-coverage-node-source-scope.js" );
const { fsPosix } = require( "./project-path-utilities.js" );

const reSourceExt = /\.(?:c|m)?jsx?$|\.(?:sh|bash)$/;
const reTestFile = /\.test\.(?:c|m)?jsx?$/;
const reDirBuilt = /^(?:dist|build|build-[\w.-]+|out)$/;
const asDirSkip = new Set([
  "node_modules", "test", "__tests__", "dist", "build"
]);

const fsPathRel = ( sDirRoot, sPathAbs ) => fsPosix(
  path.relative( sDirRoot, sPathAbs )
);

const fnPrefixInScope = ( vsPart, vsDirSource ) => vsDirSource
  .map(( sDir ) => fnPrefixMatched( vsPart, sDir ))
  .filter(( nPrefix ) => nPrefix >= 0 && nPrefix < vsPart.length )
  .reduce(( nBest, nPrefix ) => Math.max( nBest, nPrefix ), -1 );

// @implements s-k3nfhj
// @tested-by #it-hua4fu
// @tested-by #it-l4pi5d
// @tested-by #ut-ms56dc
// #im-648d5573
const fbBashSourcePath = ( sPathRel, sDirRoot ) => {
  if( /\.(?:sh|bash)$/.test( sPathRel )){ return true;}
  if( path.extname( sPathRel ) !== "" ){ return false;}
  const sPathAbs = path.resolve( sDirRoot || process.cwd(), sPathRel );
  try{
    if(( fs.statSync( sPathAbs ).mode & 0o111 ) === 0 ){ return false;}
    const sText = fs.readFileSync( sPathAbs, "utf8" );
    return fCreateBash.fbCanReadPath( sPathAbs, sText );
  }
  catch( xErr ){ return false;}
};

// @implements s-k3nfhj
// @implements s-pmq9t1
// @implements s-q7pnuf
// @tested-by #it-un3j77
// @tested-by #it-jvpl25
// @tested-by #it-l4pi5d
// @tested-by #ut-24ux4s
// #im-e3c66dcb
const fbPathInScope = ( sPathRel, vsDirSource, sDirRoot ) => {
  const vsPart = sPathRel.split( "/" );
  const nPrefix = fnPrefixInScope( vsPart, vsDirSource );
  return (
    nPrefix >= 0
    && ( reSourceExt.test( sPathRel )
      || fbBashSourcePath( sPathRel, sDirRoot )
      || fbNodeSourcePath( sPathRel, sDirRoot ))
    && !reTestFile.test( sPathRel )
    && !fCreateBash.fbIsTestPath( sPathRel )
    && !vsPart.slice( nPrefix, -1 ).some(( sPart ) => asDirSkip.has( sPart ))
  );
};

// @implements s-d8q2m5
// @implements s-pmq9t1
// @tested-by #ut-cako49
// #im-4bb26779
const fvsDirSourceForRoot = ( sDirRoot ) => {
  const aRead = configStore.faConfig( sDirRoot );
  if( aRead.sProblem !== null ){ throw new Error( aRead.sProblem );}
  return aRead.aConfig.aCoverage.vsDirSource;
};

const fbInRootScope = ( sDirRoot, sPathRel ) => fbPathInScope(
  sPathRel, fvsDirSourceForRoot( sDirRoot ), sDirRoot
);

const fbPathInRoot = ( sPathRel ) => {
  const vsPart = sPathRel.split( "/" );
  return vsPart[ 0 ] !== ".." && !vsPart.includes( "node_modules" );
};

const fbPathBuilt = ( sPathRel ) => (
  fbPathInRoot( sPathRel )
  && reSourceExt.test( sPathRel )
  && sPathRel.split( "/" ).slice( 0, -1 ).some(( sPart ) => (
    reDirBuilt.test( sPart )
  ))
);

module.exports = {
  fsPosix,
  fsPathRel,
  fbBashSourcePath,
  fbNodeSourcePath,
  fbPathInScope,
  fvsDirSourceForRoot,
  fbInRootScope,
  fbPathInRoot,
  fbPathBuilt
};
