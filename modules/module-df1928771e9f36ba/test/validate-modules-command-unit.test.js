"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/validate-modules.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @proves s-5a1772
// @proves s-v7qc2x
// @proves s-a9m6k3
// @proves s-c3r9vt
/* {#ut-buyvi5} */ test( "reports dependency evidence and refuses an invalid accepted map", () => {
  const sTmp = path.join( __dirname, "../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-validate-modules-command-" ));
  const sModuleId = "module-aaaaaaaaaaaaaaaa";
  const sModuleDir = `modules/${sModuleId}`;
  const sSource = path.join( sRoot, sModuleDir, "src/service.js" );
  const sMapPath = path.join( sRoot, ".concord/module-map.json" );
  const sSourceText = [
    "// @implements s-servic",
    'import "node:fs";',
    'import "external-package";',
    'import "./missing.js";'
  ].join( "\n" ) + "\n";
  const sMapText = JSON.stringify({
    schema_version: 2,
    modules: [{
      id: sModuleId, name: "Service", purpose: "Service behavior",
      directory: sModuleDir, dependencies: []
    }],
    retired_modules: [],
    reviewed_external_dependencies: []
  });
  try{
    fs.mkdirSync( path.dirname( sMapPath ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, sModuleDir, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fWriteConcord( sRoot, {
      spec_directories: [ "specs", "modules" ],
      read_directories: [ "." ],
      ignored_directories: [],
      languages: [ "javascript" ],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    fs.mkdirSync( path.dirname( sSource ), { recursive: true });
    fs.writeFileSync( sSource, sSourceText );
    fs.writeFileSync(
      path.join( sRoot, sModuleDir, "specs/service.md" ),
      "# Service\n\n{#s-servic <arch} Service contract.\n"
    );
    fs.writeFileSync( sMapPath, sMapText );
    let sOutput = "", sError = "";
    const nExit = fzMain(
      [], sRoot, ( sText ) => { sOutput += sText; },
      ( sText ) => { sError += sText; }
    );

    expect( nExit ).toBe( 1 );
    expect( sOutput ).toContain( "Module map: invalid" );
    expect( sOutput ).toContain( "./missing.js" );
    expect( sOutput ).toContain( "External dependency evidence" );
    expect( sOutput ).toContain( "node:fs (runtime built-in)" );
    expect( sOutput ).toContain( "external-package (external package)" );
    expect( sError ).toBe( "" );
    expect( fs.readFileSync( sMapPath, "utf8" )).toBe( sMapText );
    expect( fs.readFileSync( sSource, "utf8" )).toBe( sSourceText );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
