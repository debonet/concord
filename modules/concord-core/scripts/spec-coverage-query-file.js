"use strict";

const path = require( "path" );
const { fsPosix, fbPathInScope } = require( "./spec-coverage-collect.js" );
const { fbCovered } = require( "./spec-coverage-review.js" );
const { fsFile } = require( "./spec-coverage-map.js" );
const { faMapForRoot } = require( "./spec-coverage-query-map.js" );

// @implements s-kmdwax
// @implements s-sy3erx
// @implements s-4h0x2n
// @implements s-m9434k
// #im-63959408
// @tested-by #ut-q4i8j4
// @tested-by #ut-1udr1p
// @tested-by #ut-zjjmpy
const fsScopeShown = ( vsDirSource ) => vsDirSource
  .map(( sDir ) => sDir.replace( /\/*$/, "/" ))
  .join( ", " );

const fzFile = ( aCtx, aMeasurement, sArg ) => {
  const vsDirSource = aCtx.aCoverage.vsDirSource;
  const sPath = fsPosix( path.relative(
    aCtx.sDirRoot, path.resolve( aCtx.sDirRoot, sArg || "" )
  ));
  if( !fbPathInScope( sPath, vsDirSource, aCtx.sDirRoot,
    aCtx.aConfig.vsDirIgnored || [], aCtx.aConfig.vsPathTest || [] )){
    aCtx.fWriteErr( "spec-coverage: " + sArg + " is not source in scope ("
      + fsScopeShown( vsDirSource ) + ")\n" );
    return 1;
  }
  const aMap = faMapForRoot( aCtx, aMeasurement );
  aCtx.fWrite( fsFile( aMap, sPath ));
  return aMap.vaRegion.some(( aRegion ) => (
    aRegion.sPath === sPath && !fbCovered( aRegion )
  )) ? 1 : 0;
};

module.exports = { fzFile };
