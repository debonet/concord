"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );

const sFile = ".concord/specification-hashes.json";

// @implements s-418c79
// @tested-by #ut-vkrwcf
// #im-4a3f0c21
const fzWriteIntegrity = ( sDirRoot, aResult, sFile ) => {
  const sText = JSON.stringify({
    version: aResult.aNext.version || 2,
    statements: Object.fromEntries(
      Object.entries( aResult.aNext.statements ).sort(([ sA ], [ sB ]) => (
        sA.localeCompare( sB )
      ))
    )
  }, null, 2 ) + "\n";
  const sPath = path.join( sDirRoot, sFile );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  const sTempPath = sPath + "." + process.pid + "."
    + crypto.randomBytes( 8 ).toString( "hex" ) + ".tmp";
  try{
    fs.writeFileSync( sTempPath, sText, { flag: "wx" });
    fs.renameSync( sTempPath, sPath );
  }
  catch( xError ){
    try{ fs.unlinkSync( sTempPath ); } catch( _xIgnored ){}
    throw xError;
  }
};

// @implements s-ugwwrs
// @implements s-4w7k2p
// @tested-by #ut-9wy6jk
// @tested-by #ut-rst007
// #im-d7ac548a
const fzWriteSpecificationIntegrity = ( sDirRoot, aResult ) => (
  fzWriteIntegrity( sDirRoot, aResult, sFile )
);

module.exports = { sFile, fzWriteIntegrity, fzWriteSpecificationIntegrity };
