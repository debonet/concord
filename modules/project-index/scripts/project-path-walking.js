"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @implements s-u2f7n6
// @implements s-f6v2q9
// @implements s-a9p2v6
// @implements s-bpzckm
// @implements s-pkmrq7
// @implements s-6g7x55
// @implements s-6g7x56
// @tested-by #ut-zwa51e
// @tested-by #ut-6efnfk
// @tested-by #ut-7f6l71
// @tested-by #ut-prjbd2
// #im-a1ba2a8a
const fvaWalkProjectPaths = (
  sProjectRoot, vaReadDirectory, vaIgnoredDirectory, vaExcludedRoot = []
) => {
  const sRoot = path.resolve( sProjectRoot );
  const asPath = new Set();
  const vsExcluded = vaExcludedRoot.map(( sPath ) => path.posix.normalize(
    sPath.replace( /\\/g, "/" )
  ));
  const fbExcluded = ( sPath ) => vsExcluded.some(( sExcluded ) => (
    sPath === sExcluded || sPath.startsWith( sExcluded + "/" )
  ));
  const fVisitDirectory = ( sDirectory ) => {
    const sRelativeDirectory = sDirectory === "." ? "" : sDirectory
      .split( path.sep ).join( "/" );
    if( sRelativeDirectory && fbExcluded( sRelativeDirectory )){ return; }
    const sDirectoryFull = path.resolve( sRoot, sDirectory );
    if( !fs.existsSync( sDirectoryFull )){ return;}
    fs.readdirSync( sDirectoryFull, { withFileTypes: true }).forEach((
      aEntry
    ) => {
      if( vaIgnoredDirectory.includes( aEntry.name )){ return;}
      const sEntryFull = path.join( sDirectoryFull, aEntry.name );
      if( aEntry.isDirectory() ){
        fVisitDirectory( path.relative( sRoot, sEntryFull ));
        return;
      }
      if( !aEntry.isFile() ){ return;}
      const sPath = path.relative( sRoot, sEntryFull )
        .split( path.sep ).join( "/" );
      asPath.add( sPath );
    });
  };
  vaReadDirectory.forEach( fVisitDirectory );
  return Array.from( asPath ).sort();
};

module.exports = { fvaWalkProjectPaths };
