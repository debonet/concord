"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/validate-modules.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @proves s-ace983
// @proves s-887d80
// @proves s-b4559b
// @proves s-a3bc17
// @proves s-b02258
/* {#ut-meri1m} */ test( "validates the accepted map without reading proposal state", () => {
  const sTmp = path.join( __dirname, "../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-validate-map-isolation-" ));
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fWriteConcord( sRoot, {
      spec_directories: [ "specs", "modules" ],
      read_directories: [ "modules", "site" ],
      ignored_directories: [],
      languages: [ "javascript" ],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    fs.mkdirSync( path.join( sRoot, ".concord/modularization-proposals" ),
      { recursive: true }
    );
    fs.writeFileSync(
      path.join( sRoot, ".concord/modularization-proposals/pending.json" ), "{"
    );
    const sMapPath = path.join( sRoot, ".concord/module-map.json" );
    const sModuleA = "modules/module-aaaaaaaaaaaaaaaa";
    const sModuleB = "modules/module-bbbbbbbbbbbbbbbb";
    fs.mkdirSync( path.join( sRoot, sModuleA, "src" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, sModuleB, "src" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, sModuleA, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, sModuleB, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "site" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, sModuleA, "src/a.js" ),
      '// @implements s-aaaaaa\n// #im-aaaaaa\n'
        + 'import "../../module-bbbbbbbbbbbbbbbb/src/b.js";\n' );
    fs.writeFileSync( path.join( sRoot, sModuleB, "src/b.js" ),
      '// @implements s-bbbbbb\n// #im-bbbbbb\n'
        + 'import "../../module-aaaaaaaaaaaaaaaa/src/a.js";\n' );
    fs.writeFileSync( path.join( sRoot, sModuleA, "specs/a.md" ),
      "{#s-aaaaaa <arch} A.\n" );
    fs.writeFileSync( path.join( sRoot, sModuleB, "specs/b.md" ),
      "{#s-bbbbbb <arch} B.\n" );
    fs.writeFileSync( path.join( sRoot, "site/shared.js" ), "export {};\n" );
    const sMapText = JSON.stringify({
      schema_version: 2,
      modules: [
        { id: "module-aaaaaaaaaaaaaaaa", name: "Alpha", purpose: "A",
          directory: sModuleA, dependencies: [], source_files: [ "site/shared.js" ] },
        { id: "module-bbbbbbbbbbbbbbbb", name: "Beta", purpose: "B",
          directory: sModuleB, dependencies: [], source_files: [ "site/shared.js" ] }
      ],
      retired_modules: [],
      reviewed_external_dependencies: []
    });
    fs.writeFileSync( sMapPath, sMapText );

    let sOutput = "", sError = "";
    const nExit = fzMain(
      [], sRoot, ( sText ) => { sOutput += sText; },
      ( sText ) => { sError += sText; }
    );

    expect( nExit ).toBe( 1 );
    expect( sOutput ).toContain( "Module map: invalid" );
    expect( sOutput ).toMatch( /multiple module source lists|shared file/u );
    expect( sOutput ).toMatch( /dependency cycle|cycle:/u );
    expect( sOutput ).not.toContain( "pending.json" );
    expect( sError ).toBe( "" );
    expect( fs.readFileSync( sMapPath, "utf8" )).toBe( sMapText );
    expect( fs.readFileSync(
      path.join( sRoot, ".concord/modularization-proposals/pending.json" ), "utf8"
    )).toBe( "{" );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
