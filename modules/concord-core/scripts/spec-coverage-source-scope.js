"use strict";

const path = require( "path" );
const { fnPrefixMatched, configStore } = require( "../../project-index/scripts/concord-config.js" );
const fCreateBash = require( "../../language-readers/scripts/languages/bash.js" );
const fCreatePython = require( "../../language-readers/scripts/languages/python.js" );
const aPythonReader = fCreatePython({});
const fbBashSourcePath = fCreateBash.fbCoverageSourcePath;
const { fbNodeSourcePath } = require( "./spec-coverage-node-source-scope.js" );
const { fsPosix } = require( "./project-path-utilities.js" );

const reSourceExt = /\.(?:c|m)?jsx?$|\.(?:sh|bash)$|\.py$/;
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



// @implements s-bnd029
// @implements s-q7pnuf
// @implements s-pmq9t1
// @implements s-qx8v2s
// @tested-by #ut-24ux4s
// #im-e3c66dcb
const fbPathInScope = (
  sPathRel, vsDirSource, sDirRoot, vsDirIgnored = [], vsPathTest = []
) => {
  const vsPart = sPathRel.split( "/" );
  const nPrefix = fnPrefixInScope( vsPart, vsDirSource );
  return (
    nPrefix >= 0
    && ( reSourceExt.test( sPathRel )
      || fbBashSourcePath( sPathRel, sDirRoot )
      || fbNodeSourcePath( sPathRel, sDirRoot ))
    && !reTestFile.test( sPathRel )
    && !vsPathTest.includes( sPathRel )
    && !aPythonReader.fbIsTestPath( sPathRel )
    && !fCreateBash.fbIsTestPath( sPathRel )
    && !vsPart.slice( nPrefix, -1 ).some(( sPart ) => vsDirIgnored.includes( sPart ))
    && !vsPart.slice( nPrefix, -1 ).some(( sPart ) => asDirSkip.has( sPart ))
  );
};

// @implements s-d8q2m5
// @implements s-bnd029
// @tested-by #ut-cako49
// #im-4bb26779
const fvsDirSourceForRoot = ( sDirRoot ) => {
  const aRead = configStore.faConfig( sDirRoot );
  if( aRead.sProblem !== null ){ throw new Error( aRead.sProblem );}
  return aRead.aConfig.aCoverage.vsDirSource;
};

const fbInRootScope = ( sDirRoot, sPathRel ) => {
  const aRead = configStore.faConfig( sDirRoot );
  if( aRead.sProblem !== null ){ throw new Error( aRead.sProblem );}
  return fbPathInScope(
    sPathRel, aRead.aConfig.aCoverage.vsDirSource, sDirRoot,
    aRead.aConfig?.vsDirIgnored || [], aRead.aConfig?.vsPathTest || []
  );
};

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
