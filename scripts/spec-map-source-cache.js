"use strict";

const fs = require( "fs" );
const path = require( "path" );

const faCacheMethods = () => ({
  // @implements s-akhzjv
  // @tested-by #ut-5egi4a
  // #im-7f58f761
  fWriteText( sPath, sText ){
    fs.writeFileSync( path.join( this.sDirRoot, sPath ), sText );
    this.aParseCache?.fInvalidateFile( sPath );
  }
});

module.exports = { faCacheMethods };
