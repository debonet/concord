"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @implements s-418c79
// @tested-by #ut-9wy6jk
// #im-4a3f0c21
const fzWriteIntegrity = ( sDirRoot, aResult, sFile ) => {
  const sText = JSON.stringify({
    version: 2,
    statements: Object.fromEntries(
      Object.entries( aResult.aNext.statements ).sort(([ sA ], [ sB ]) => (
        sA.localeCompare( sB )
      ))
    )
  }, null, 2 ) + "\n";
  const sPath = path.join( sDirRoot, sFile );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

module.exports = { fzWriteIntegrity };
