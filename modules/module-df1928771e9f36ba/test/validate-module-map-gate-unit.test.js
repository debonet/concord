"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/project-relationship-context.js" );
const { fzGate } = require( "../scripts/validate.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @proves s-49a72f
// @proves s-38385c
// @proves s-5ad7c1
// @proves s-xidan2
/* {#ut-86m1ki} */ test( "validate gates an accepted module map but ignores absent maps", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/validate-module-map-gate-" )
  );
  try{
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sDirRoot, ".concord/modularization-proposals" ),
      { recursive: true }
    );
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ], read_directories: [ "specs" ],
      ignored_directories: [], suites: [{ name: "root", directories: [ "test" ] }]
    });
    fs.mkdirSync( path.join( sDirRoot, "modules/a" ), { recursive: true });
    fs.writeFileSync(
      path.join( sDirRoot, ".concord/modularization-proposals/pending.json" ), "{"
    );
    let aContext = faContextModel( sDirRoot );
    let sOutput = "";
    const cWithoutMap = fzGate(
      aContext.reader, ( sText ) => { sOutput += sText; }
    );
    expect( sOutput ).not.toMatch( /\(66\)/ );
    expect( sOutput ).not.toMatch( /pending\.json/ );

    const aModule = { id: "module-aaaaaaaaaaaaaaaa", name: "Module A",
      purpose: "A module", directory: "modules/a", dependencies: [] };
    fs.writeFileSync( path.join( sDirRoot, ".concord/module-map.json" ),
      JSON.stringify({ schema_version: 2, modules: [ aModule, { ...aModule } ],
        retired_modules: [], reviewed_external_dependencies: [] })
    );

    aContext = faContextModel( sDirRoot );
    sOutput = "";
    const cExit = fzGate( aContext.reader, ( sText ) => { sOutput += sText; });
    expect( cExit ).toBe( 1 );
    expect( sOutput ).toMatch( /\(66\).*module id module-aaaaaaaaaaaaaaaa is duplicated/ );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
