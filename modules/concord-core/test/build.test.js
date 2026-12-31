// @spec specs/build.md

"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const aPackage = require( "../../../package.json" );

const sRoot = path.resolve( __dirname, "../../.." );
const sPathConcord = path.join( sRoot, "bin", "concord" );

// @proves s-hffc34
// @proves s-pn4lzd
// @proves s-n5x9d1
/* {#ut-nx07q4} */ test( "the default and full test commands use Concord's declared suites", () => {
  expect( aPackage.scripts.test ).toBe( "bin/concord test" );
  expect( aPackage.scripts[ "test:full" ] ).toBe( "bin/concord test --full" );
  expect( aPackage.scripts[ "test:website" ] ).toContain( "run-jest.js" );
  expect( aPackage.scripts[ "test:website" ] ).toContain( "test/website.test.js" );
  expect( fs.existsSync( path.join(
    sRoot, "modules/concord-core/test/website.test.js"
  ))).toBe( true );
});

// @proves s-z9m3q2
/* {#ut-mr3mli} */ test( "Jest ignores generated test fixtures under module tmp directories", () => {
  const vaIgnore = aPackage.jest.testPathIgnorePatterns
    .map(( sPattern ) => sPattern.replace( "<rootDir>", sRoot ));
  const sModuleFixture = path.join(
    sRoot, "modules", "module-example", "tmp", "generated.test.js"
  );
  expect( vaIgnore.some(( sPattern ) => new RegExp( sPattern ).test( sModuleFixture )))
    .toBe( true );
});

// @proves s-3bi3jy
/* {#ut-te4xor} */ test( "browser installation script installs Chromium", () => {
  expect( aPackage.scripts[ "install:website-browser" ] ).toContain(
    "playwright install chromium"
  );
});





// @proves s-6v1maj
/* {#ut-p8j7w3} */ test( "the removed spec-map command is absent from the package", () => {
  expect( fs.existsSync( path.join( sRoot, "bin", "spec-map" ))).toBe( false );
  const aRun = spawnSync( process.execPath, [ sPathConcord, "spec-map", "--help" ], {
    cwd: sRoot, encoding: "utf8"
  });
  expect( aRun.status ).toBe( 2 );
  expect( aRun.stdout ).toBe( "" );
  expect( aRun.stderr ).toContain( "usage: concord <utility>" );
});

// @proves s-s6e3j6
// @proves s-6c212e
// @proves s-4h3884
/* {#ut-mdctbw} */ test( "the npm package contains its runtime resources and excludes the website", () => {
  const vaRequired = [
    "AGENTS.md", "README.md", "observations.md", "orchestration.md",
    "bin/", "docs/", "roles/", "skills/concord/SKILL.md", "specs/", "modules/"
  ];
  for( const sPath of vaRequired ){
    expect( aPackage.files ).toContain( sPath );
  }

  const aPack = spawnSync( "npm", [ "pack", "--dry-run", "--json" ], {
    cwd: sRoot,
    encoding: "utf8",
    env: {
      ...process.env,
      NPM_CONFIG_CACHE: path.join( sRoot, "tmp", "npm-cache" )
    },
    maxBuffer: 64 * 1024 * 1024
  });
  expect( aPack.status ).toBe( 0 );
  const vaPacked = JSON.parse( aPack.stdout )[ 0 ].files.map(( aFile ) => aFile.path );
  for( const sPath of [
    "AGENTS.md", "README.md", "observations.md", "orchestration.md",
    "bin/concord", "bin/modules", "modules/concord-core/bin/modules",
    "docs/migration-20261208.md", "roles/architect.md",
    "skills/concord/SKILL.md", "modules/concord-core/specs/concord-core/build.md",
    "modules/concord-core/scripts/concord.js"
  ]){
    expect( vaPacked ).toContain( sPath );
  }
  expect( vaPacked.some(( sPath ) => sPath.startsWith( "site/" ))).toBe( false );
});

// @proves s-m0o9n9
// @proves s-hlhd1s
/* {#ut-p59qes} */ test( "npm package file list includes the canonical skill without its sidecar", () => {
  expect( aPackage.files ).toContain( "skills/concord/SKILL.md" );
  expect( aPackage.files ).not.toContain( "skills/concord/SKILL.md.concord" );
});
