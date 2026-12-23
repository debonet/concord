"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { sFile } = require( "./motive-integrity.js" );

// @implements s-motv13
// @tested-by #ut-mvw001
// #im-d4b19a2e
const fzWriteMotiveIntegrity = ( sDirRoot, aResult ) => {
  const sText = JSON.stringify({
    version: 1,
    motives: Object.fromEntries( Object.entries( aResult.aNext.motives )
      .sort(([ sA ], [ sB ]) => sA.localeCompare( sB )))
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

module.exports = { fzWriteMotiveIntegrity };
