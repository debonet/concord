"use strict";

const path = require( "path" );

// @implements s-1lktaq
// #im-de50da78
// @tested-by #ut-5eix25
const fsEnvironmentResolved = ( sEnvConfig, sDirSuite ) => {
  const sEnv = sEnvConfig === undefined ? "node" : sEnvConfig;
  if( path.isAbsolute( sEnv )){ return sEnv;}
  const vsName = [ "jest-environment-" + sEnv, sEnv ];
  for( const sName of vsName ){
    try{ return require.resolve( sName, { paths: [ sDirSuite ]});}
    catch( xErr ){ continue;}
  }
  return sEnv;
};

module.exports = { fsEnvironmentResolved };
