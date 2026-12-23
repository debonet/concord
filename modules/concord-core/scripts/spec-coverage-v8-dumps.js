"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fxJsonRead } = require( "./spec-coverage-collect.js" );

const sPrefixDump = "coverage-";
const sSuffixDump = ".json";

const fvsPathDump = ( sDir ) => (
  sDir !== null && fs.existsSync( sDir )
    ? fs.readdirSync( sDir )
      .filter(( sName ) => (
        sName.startsWith( sPrefixDump ) && sName.endsWith( sSuffixDump )
      ))
      .sort()
      .map(( sName ) => path.join( sDir, sName ))
    : []
);

// @implements s-2hdwqq
// @tested-by #ut-wg4mdq
// #im-0e4c6f1a
const fvaScriptForDump = ( sDir ) => {
  const vsPath = fvsPathDump( sDir );
  return {
    cDump: vsPath.length,
    vaScript: vsPath.flatMap(( sPath ) => {
      const aDump = fxJsonRead( sPath );
      return aDump && Array.isArray( aDump.result ) ? aDump.result : [];
    })
  };
};

module.exports = { fvaScriptForDump };
