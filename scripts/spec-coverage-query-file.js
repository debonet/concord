"use strict";

const path = require( "path" );
const { fsPosix, fbPathInScope } = require( "./spec-coverage-collect.js" );
const { fsFile } = require( "./spec-coverage-map.js" );
const { faMapForRoot } = require( "./spec-coverage-query-map.js" );

// @implements s-kmdwax
// @implements s-sy3erx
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
  if( !fbPathInScope( sPath, vsDirSource )){
    aCtx.fWriteErr( "spec-coverage: " + sArg + " is not source in scope ("
      + fsScopeShown( vsDirSource ) + ")\n" );
    return 1;
  }
  aCtx.fWrite( fsFile( faMapForRoot( aCtx, aMeasurement ), sPath ));
  return 0;
};

module.exports = { fzFile };
