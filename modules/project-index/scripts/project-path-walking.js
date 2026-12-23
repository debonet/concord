"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @implements s-u2f7n6
// @implements s-f6v2q9
// @implements s-a9p2v6
// @implements s-bpzckm
// @implements s-pkmrq7
// @tested-by #ut-zwa51e
// @tested-by #ut-6efnfk
// @tested-by #ut-7f6l71
// #im-a1ba2a8a
const fvaWalkProjectPaths = (
  sProjectRoot, vaReadDirectory, vaIgnoredDirectory
) => {
  const sRoot = path.resolve( sProjectRoot );
  const asPath = new Set();
  const fVisitDirectory = ( sDirectory ) => {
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
