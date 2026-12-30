"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sDirRepo = path.resolve( __dirname, "../.." );
const fvaFiles = ( sDirectory ) => fs.readdirSync( sDirectory, {
  withFileTypes: true
}).flatMap(( aEntry ) => {
  if( [ "test", "tmp" ].includes( aEntry.name )){ return []; }
  const sPath = path.join( sDirectory, aEntry.name );
  return aEntry.isDirectory() ? fvaFiles( sPath )
    : aEntry.isFile() ? [ sPath ] : [];
});
const reRequire = /require\(\s*"([^".][^"]*)"\s*\)/g;
const asBuiltin = new Set( require( "module" ).builtinModules );
const fsPackageForRequest = ( sRequest ) => {
  const vsPart = sRequest.split( "/" );
  return sRequest.startsWith( "@" )
    ? vsPart.slice( 0, 2 ).join( "/" )
    : vsPart[ 0 ];
};
const fsRepoText = ( sPathRel ) => fs.readFileSync(
  path.join( sDirRepo, sPathRel ), "utf8"
);

// @proves s-e2k4p9
// @proves s-9r4b2q
/* {#it-gcnx5o} */ test( "Concord's npm helper scripts call the master command", () => {
  const aPackage = JSON.parse( fsRepoText( "package.json" ));
  expect( aPackage.scripts ).toMatchObject({
    validate: "bin/concord validate",
    remap: "bin/concord remap",
    clean: "bin/concord clean",
    "find-conflicts": "bin/concord find-conflicts",
    query: "bin/concord query",
    diagnostics: "bin/concord diagnostics",
    "spec-coverage": "bin/concord spec-coverage",
    "agents-sync": "bin/concord agents-sync",
    "hook-install": "bin/concord concord-hook install",
    "link-propose": "bin/concord migrate link-propose",
    "link-refine": "bin/concord migrate link-refine"
  });
  expect( aPackage.scripts ).not.toHaveProperty( "reamp" );
  expect( aPackage.scripts[ "test:full" ] ).toBe( "bin/concord test --full" );
  const sReadme = fsRepoText( "README.md" );
  const sAgents = fsRepoText( "AGENTS.md" );
  expect( sReadme ).toContain( "npm install --global @debonet/concord" );
  expect( sAgents ).toContain( "npm install --global @debonet/concord" );
  expect( sReadme ).toMatch( /`npm run test:full`/ );
  expect( sReadme ).toMatch( /`concord validate --full`/ );
  const saPortableInstructions = [
    sReadme, sAgents,
    fsRepoText( "guidance/concord-process.md" ),
    fsRepoText( "roles/fixer.md" ),
    fsRepoText( "roles/link-refiner.md" ),
    fsRepoText( "roles/test-refiner.md" ),
    fsRepoText( "docs/migration-20261225.md" ),
    fsRepoText( "docs/migration-20261226.md" )
  ];
  saPortableInstructions.forEach(( sText ) => {
    expect( sText ).not.toContain( "npm install --save-dev @debonet/concord" );
    expect( sText ).not.toContain( "~/@concord" );
    expect( sText ).not.toContain( "In Concord's source checkout" );
  });
  expect( saPortableInstructions[ 2 ] ).toContain( "globally installed" );
  expect( saPortableInstructions[ 1 ] ).toContain( "child validation uses the globally installed Concord package" );
  expect( saPortableInstructions[ 4 ] ).toContain( "globally installed `concord` command" );
  expect( saPortableInstructions[ 5 ] ).toContain( "globally installed `concord` command" );
  saPortableInstructions.forEach(( sText ) => {
    expect( sText ).not.toMatch( /\/Users\/[^\s`]+/u );
  });
  const sChildSpec = fsRepoText( "modules/concord-core/specs/git-subproject-validation.md" );
  expect( sChildSpec ).toContain( "npm root --global" );
  expect( sChildSpec ).toContain( "does not inspect or prefer a project-local package" );
  const sMigration = fsRepoText( "docs/migration-20261226.md" );
  expect( sMigration ).toContain( "A child no longer needs its own `@debonet/concord` entry" );
  expect( sMigration ).toContain( "does not install packages or contact the registry" );
});

// @proves s-zrgt7e
/* {#it-u82moq} */ test( "every npm module a command file loads is a Concord dependency", () => {
  const aPackage = JSON.parse( fsRepoText( "package.json" ));
  const vsPackage = [ "bin", "modules" ]
    .flatMap(( sDir ) => fvaFiles( path.join( sDirRepo, sDir )))
    .flatMap(( sPath ) => Array.from(
      fs.readFileSync( sPath, "utf8" ).matchAll( reRequire ),
      ( vs ) => vs[ 1 ]
    ))
    .filter(( sRequest ) => !asBuiltin.has( sRequest.replace( /^node:/, "" )))
    .map( fsPackageForRequest );
  expect( vsPackage.length ).toBeGreaterThan( 0 );
  vsPackage.forEach(( sPackage ) => (
    expect( Object.keys( aPackage.dependencies )).toContain( sPackage )
  ));
});
