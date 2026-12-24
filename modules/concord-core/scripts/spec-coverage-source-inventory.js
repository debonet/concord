"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { fbPathInScope, fsPosix } = require(
  "./spec-coverage-source-scope.js"
);
const { fvnLineExecutable } = require( "./spec-coverage-source-lines.js" );

// @implements s-ii54an
// @implements s-46jkes
// @implements s-g4m2qd
// @implements s-jhyvxq
// @implements s-qx8v2s
// @implements s-7mylkq
// #im-d9745733
// @tested-by #it-un3j77
// @tested-by #it-jvpl25
// @tested-by #ut-2kwr6j
// @tested-by #ut-7mylkq
const fvsPathSourceInScope = (
  sDirRoot, vsDirSource, vsPathExcluded = []
) => {
  const configReader = new ConfigReader( sDirRoot );
  const aRead = configReader.faConfig();
  const vsDirIgnored = aRead.aConfig?.vsDirIgnored || [];
  const vsPathTest = aRead.aConfig?.vsPathTest || [];
  const vsPathSource = Array.from( new Set( vsDirSource
    .flatMap(( sDir ) => configReader.fvsDirExpanded( sDir, vsDirIgnored ))
    .filter(( sDir ) => fs.existsSync( path.join( sDirRoot, sDir )))
    .flatMap(( sDir ) => (
      fs.readdirSync( path.join( sDirRoot, sDir ), { recursive: true })
        .map(( sPathRel ) => fsPosix( path.join( sDir, sPathRel )))
    ))
    .map(( sPath ) => {
      try {
        const sReal = fs.realpathSync( path.join( sDirRoot, sPath ));
        const sRelative = fsPosix( path.relative( sDirRoot, sReal ));
        return sRelative === ".." || sRelative.startsWith( "../" )
          ? null : sRelative;
      } catch { return null; }
    })
    .filter(( sPath ) => sPath !== null )
    .filter(( sPath ) => fbPathInScope(
      sPath, vsDirSource, sDirRoot, vsDirIgnored, vsPathTest
    ))
    .filter(( sPath ) => fs.statSync( path.join( sDirRoot, sPath )).isFile())
  )).sort();
  const vsPathNotInScope = vsPathExcluded.filter(( sPath ) => (
    !vsPathSource.includes( sPath )
  ));
  if( vsPathNotInScope.length ){
    throw new Error( "coverage.excluded_source_files names files outside "
      + "the measured source scope: " + vsPathNotInScope.join( ", " ));
  }
  return vsPathSource.filter(( sPath ) => !vsPathExcluded.includes( sPath ));
};

const favsTextInScope = ( sDirRoot, vsDirSource, vsPathExcluded = [] ) => new Map(
  fvsPathSourceInScope( sDirRoot, vsDirSource, vsPathExcluded ).map(( sPath ) => [
    sPath, fs.readFileSync( path.join( sDirRoot, sPath ), "utf8" )
  ])
);

module.exports = { fvnLineExecutable, fvsPathSourceInScope, favsTextInScope };
