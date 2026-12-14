"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );

const asIgnored = new Set([ ".git", "node_modules", "tmp", "coverage", "dist", "build" ]);
const reMotiveHash = /\b(m-[a-z0-9]{6})@[0-9a-f]{7}\b/g;

const fzAtomicWrite = ( sPath, sText, nMode ) => {
  const sTemp = sPath + "." + process.pid + "."
    + crypto.randomBytes( 8 ).toString( "hex" ) + ".tmp";
  try{
    fs.writeFileSync( sTemp, sText, { flag: "wx", mode: nMode });
    fs.renameSync( sTemp, sPath );
  }
  catch( xError ){
    try{ fs.unlinkSync( sTemp ); } catch( _xIgnored ){}
    throw xError;
  }
};

// @implements s-mig021
// @implements s-mig023
// @implements s-mig024
// @implements s-mig025
// @implements s-mig026
// @implements s-mig029
// @tested-by #ut-mvh001
// #im-90ac71e4
const faStripMotiveHashes = ( sDirRoot, { maProtectedTextSpan = new Map() } = {}) => {
  let cFiles = 0;
  let cReferences = 0;
  const vaChanged = [];
  const fWalk = ( sDir ) => {
    fs.readdirSync( sDir, { withFileTypes: true })
      .sort(( aA, aB ) => aA.name.localeCompare( aB.name ))
      .forEach(( aEntry ) => {
        if( aEntry.isSymbolicLink() ){ return; }
        const sPath = path.join( sDir, aEntry.name );
        if( aEntry.isDirectory() ){
          if( !asIgnored.has( aEntry.name )){ fWalk( sPath ); }
          return;
        }
        if( !aEntry.isFile() ){ return; }
        const aBuffer = fs.readFileSync( sPath );
        if( aBuffer.includes( 0 )){ return; }
        const sOriginal = aBuffer.toString( "utf8" );
        let cHere = 0;
        const vaProtected = maProtectedTextSpan.get(
          path.relative( sDirRoot, sPath ).split( path.sep ).join( "/" )
        ) || [];
        const sNext = sOriginal.replace( reMotiveHash, ( sMatch, sId, nOffset ) => {
          if( vaProtected.some(( aSpan ) => nOffset >= aSpan.nStart
            && nOffset < aSpan.nEnd )){
            return sMatch;
          }
          cHere++;
          return sId;
        });
        if( cHere === 0 ){ return; }
        const aStat = fs.statSync( sPath );
        fzAtomicWrite( sPath, sNext, aStat.mode );
        cFiles++;
        cReferences += cHere;
        vaChanged.push( path.relative( sDirRoot, sPath ).split( path.sep ).join( "/" ));
      });
  };
  fWalk( sDirRoot );
  return { cFiles, cReferences, vaChanged };
};

module.exports = { faStripMotiveHashes };
