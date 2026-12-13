"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { builtinModules } = require( "module" );

const sDirRoot = path.join( __dirname, ".." );
const sPathSpecMap = path.join( sDirRoot, "scripts", "spec-map-index.js" );
const reRequire = /require\(\s*"([^".][^"]*)"\s*\)/g;
const asBuiltin = new Set( builtinModules );
const fsPackageForRequest = ( sRequest ) => {
  const vsPart = sRequest.split( "/" );
  return sRequest.startsWith( "@" )
    ? vsPart.slice( 0, 2 ).join( "/" )
    : vsPart[ 0 ];
};

// @proves s-zrgt7e
/* {#ut-swd72u} */ test( "the shared index resolves its npm modules from Concord dependencies", () => {
  const aPackage = JSON.parse( fs.readFileSync(
    path.join( sDirRoot, "package.json" ), "utf8"
  ));
  const sSource = fs.readFileSync( sPathSpecMap, "utf8" );
  const vsRequest = Array.from( sSource.matchAll( reRequire ), ( vs ) => vs[ 1 ])
    .filter(( sRequest ) => !asBuiltin.has( sRequest.replace( /^node:/, "" )));
  const vsPackage = Array.from( new Set( vsRequest.map( fsPackageForRequest )));
  const sDirModules = path.join( sDirRoot, "node_modules" );

  expect( vsPackage.length ).toBeGreaterThan( 0 );
  vsRequest.forEach(( sRequest ) => {
    const sResolved = require.resolve( sRequest, {
      paths: [ path.dirname( sPathSpecMap ) ]
    });
    expect( path.relative( sDirModules, sResolved )).not.toMatch(/^\.\./);
  });
  vsPackage.forEach(( sPackage ) => (
    expect( Object.keys( aPackage.dependencies )).toContain( sPackage )
  ));
});
