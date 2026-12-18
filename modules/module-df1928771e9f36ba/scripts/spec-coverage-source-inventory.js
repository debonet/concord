"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "./concord-config.js" );
const { fbPathInScope, fsPosix } = require(
  "./spec-coverage-source-scope.js"
);
const { fvnLineExecutable } = require( "./spec-coverage-source-lines.js" );

// @implements s-ii54an
// @implements s-46jkes
// #im-d9745733
// @tested-by #it-un3j77
// @tested-by #it-jvpl25
// @tested-by #ut-2kwr6j
const fvsPathSourceInScope = ( sDirRoot, vsDirSource ) => {
  const configReader = new ConfigReader( sDirRoot );
  return Array.from( new Set( vsDirSource
    .flatMap(( sDir ) => configReader.fvsDirExpanded( sDir, []))
    .filter(( sDir ) => fs.existsSync( path.join( sDirRoot, sDir )))
    .flatMap(( sDir ) => (
      fs.readdirSync( path.join( sDirRoot, sDir ), { recursive: true })
        .map(( sPathRel ) => fsPosix( path.join( sDir, sPathRel )))
    ))
    .filter(( sPath ) => fbPathInScope( sPath, vsDirSource, sDirRoot ))
    .filter(( sPath ) => fs.statSync( path.join( sDirRoot, sPath )).isFile())
  )).sort();
};

const favsTextInScope = ( sDirRoot, vsDirSource ) => new Map(
  fvsPathSourceInScope( sDirRoot, vsDirSource ).map(( sPath ) => [
    sPath, fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" )
  ])
);

module.exports = { fvnLineExecutable, fvsPathSourceInScope, favsTextInScope };
