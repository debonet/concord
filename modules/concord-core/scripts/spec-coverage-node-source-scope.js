"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @implements s-29p08w
// #im-6e88e05a
// @tested-by #ut-4mzymb
const fbNodeSourcePath = ( sPathRel, sDirRoot ) => {
  if( path.extname( sPathRel ) !== "" ){ return false;}
  const sPathAbs = path.resolve( sDirRoot || process.cwd(), sPathRel );
  try{
    if(( fs.statSync( sPathAbs ).mode & 0o111 ) === 0 ){ return false;}
    return /^#!\s*\/.*\bnode(?:js)?\b/.test(
      fs.readFileSync( sPathAbs, "utf8" ).split( /\r?\n/, 1 )[ 0 ]
    );
  }
  catch( xErr ){ return false;}
};

module.exports = { fbNodeSourcePath };
