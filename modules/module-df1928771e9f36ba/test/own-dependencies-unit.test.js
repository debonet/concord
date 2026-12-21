"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { builtinModules } = require( "module" );

const sDirRoot = path.join( __dirname, "../../.." );
const reRequire = /require\(\s*"([^".][^"]*)"\s*\)/g;
const asBuiltin = new Set( builtinModules );
const fsPackageForRequest = ( sRequest ) => {
  const vsPart = sRequest.split( "/" );
  return sRequest.startsWith( "@" )
    ? vsPart.slice( 0, 2 ).join( "/" )
    : vsPart[ 0 ];
};
const fvaJavaScript = ( sDir ) => fs.readdirSync( sDir, { withFileTypes: true })
  .flatMap(( aEntry ) => {
    if( [ "test", "tmp" ].includes( aEntry.name )){ return []; }
    const sPath = path.join( sDir, aEntry.name );
    return aEntry.isDirectory()
      ? fvaJavaScript( sPath )
      : aEntry.isFile() && sPath.endsWith( ".js" ) ? [ sPath ] : [];
  });

// @proves s-zrgt7e
/* {#ut-swd72u} */ test( "Concord commands resolve npm modules from Concord dependencies", () => {
  const aPackage = JSON.parse( fs.readFileSync(
    path.join( sDirRoot, "package.json" ), "utf8"
  ));
  const vaSource = fvaJavaScript( path.join( sDirRoot, "modules" ));
  const vaExternal = vaSource.flatMap(( sPath ) => {
    const sSource = fs.readFileSync( sPath, "utf8" );
    return Array.from( sSource.matchAll( reRequire ), ( vs ) => ({
      sPath, sRequest: vs[ 1 ]
    })).filter(( aRequest ) => (
      !asBuiltin.has( aRequest.sRequest.replace( /^node:/, "" ))
    ));
  });
  const vsPackage = Array.from(new Set(
    vaExternal.map(( aRequest ) => fsPackageForRequest( aRequest.sRequest ))
  ));
  const sDirModules = path.join( sDirRoot, "node_modules" );

  expect( vsPackage.length ).toBeGreaterThan( 0 );
  vaExternal.forEach(( aRequest ) => {
    const sResolved = require.resolve( aRequest.sRequest, {
      paths: [ path.dirname( aRequest.sPath ) ]
    });
    expect( path.relative( sDirModules, sResolved )).not.toMatch(/^\.\./);
  });
  vsPackage.forEach(( sPackage ) => (
    expect( Object.keys( aPackage.dependencies )).toContain( sPackage )
  ));
});
