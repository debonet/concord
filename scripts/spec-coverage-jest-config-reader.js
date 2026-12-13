"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @implements s-qxdm0w
// #im-74b1b08a
// @tested-by #ut-oqkmuu
const faConfigRead = ( sDirSuite ) => {
  const sPathConfig = path.join( sDirSuite, "jest.config.js" );
  if( fs.existsSync( sPathConfig )){ return require( sPathConfig );}
  const aPackage = JSON.parse(
    fs.readFileSync( path.join( sDirSuite, "package.json" ), "utf8" )
  );
  return aPackage.jest || {};
};

module.exports = { faConfigRead };
