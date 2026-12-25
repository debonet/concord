"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain, fsProjectDependencies, fsChildValidation } = require(
  "../scripts/validate-modules.js"
);
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faDependenciesByFile } = require( "../scripts/modularization-dependencies.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @proves s-6g7x4u
// @proves s-6g7x5j
/* {#ut-gpr017} */ test( "renders project-qualified dependency and child validation evidence", () => {
  expect( fsProjectDependencies({ vaProjectDependency: [
    { from_project_id: "project-parent", from: "module-a",
      to_project_id: "project-child", to: "module-b", path: "src/a.js", line: 3 },
    { from_project_id: null, from: "module-c",
      to_project_id: "project-child-2", to: "module-d", path: "src/c.js", line: null }
  ]})).toBe(
    "\nChild-project module dependencies\n"
      + "  project-parent/module-a -> project-child/module-b  src/a.js:3\n"
      + "  <parent>/module-c -> project-child-2/module-d  src/c.js:?\n"
  );
  expect( fsProjectDependencies({ vaProjectDependency: [] })).toBe( "" );
  expect( fsChildValidation({ vaChildValidation: [
    { project_id: "project-child", path: "vendor/child", status: "invalid",
      problem: "Gate refused" }
  ]})).toBe(
    "\nChild project validation\n"
      + "  project-child vendor/child: invalid — Gate refused\n"
  );
  expect( fsChildValidation({ vaChildValidation: [] })).toBe( "" );
});

// @proves s-5a1772
// @proves s-v7qc2x
// @proves s-a9m6k3
// @proves s-c3r9vt
// @proves s-55ace7
// @proves s-k7m2v9
// @proves s-w8q3m1
// @proves s-a8q3n6
// @proves s-mv1cre
// @proves s-4j5n8q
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
    'import "./missing.js";',
    "require(makePath());"
  ].join( "\n" ) + "\n";
  const aAcceptedMap = {
    schema_version: 2,
    modules: [{
      id: sModuleId, name: "Service", purpose: "Service behavior",
      directory: sModuleDir, dependencies: []
    }],
    retired_modules: [],
    reviewed_external_dependencies: []
  };
  const sMapText = JSON.stringify( aAcceptedMap );
  let sNoReadRoot;
  try{
    sNoReadRoot = fs.mkdtempSync( path.join( sTmp, "concord-validate-modules-help-" ));
    const sNoReadMapPath = path.join( sNoReadRoot, ".concord/module-map.json" );
    const sNoReadConfigPath = path.join( sNoReadRoot, "concord.json" );
    fs.mkdirSync( path.dirname( sNoReadMapPath ), { recursive: true });
    fs.writeFileSync( sNoReadMapPath, "{ invalid module map\n" );
    fs.writeFileSync( sNoReadConfigPath, "{ invalid project config\n" );
    const fReadFileSync = fs.readFileSync;
    const vaProjectRead = [];
    fs.readFileSync = function( sPathRead, ...vaArg ){
      if( typeof sPathRead === "string" && [ sNoReadMapPath, sNoReadConfigPath ].includes(
        path.resolve( sPathRead )
      )){ vaProjectRead.push( path.resolve( sPathRead )); }
      return fReadFileSync.call( this, sPathRead, ...vaArg );
    };
    let sHelpOutput = "", sHelpError = "";
    let nHelpExit;
    try{
      nHelpExit = fzMain( [ "--help" ], sNoReadRoot,
        ( sText ) => { sHelpOutput += sText; },
        ( sText ) => { sHelpError += sText; }
      );
    }
    finally { fs.readFileSync = fReadFileSync; }
    expect( nHelpExit ).toBe( 0 );
    expect( sHelpOutput ).toBe( "usage: concord validate-modules [--help]\n" );
    expect( sHelpError ).toBe( "" );
    expect( vaProjectRead ).toEqual([]);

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
    fs.writeFileSync(
      path.join( sRoot, "specs/unassigned.md" ),
      "# Unassigned\n\n{#s-unassg <arch} Outside every module root.\n"
    );
    fs.writeFileSync( sMapPath, sMapText );

    let sUsageError = "";
    expect( fzMain( [ "--unexpected" ], sRoot, () => {},
      ( sText ) => { sUsageError += sText; })).toBe( 2 );
    expect( sUsageError ).toContain( "usage: concord validate-modules" );

    let sOutput = "", sError = "";
    const nExit = fzMain(
      [], sRoot, ( sText ) => { sOutput += sText; },
      ( sText ) => { sError += sText; }
    );

    expect( nExit ).toBe( 1 );
    expect( sOutput ).toContain( "Module map: invalid" );
    expect( sOutput ).toContain( "Unassigned specifications (1): s-unassg" );
    expect( sOutput ).toContain( "./missing.js" );
    expect( sOutput ).toContain( "External dependency evidence" );
    expect( sOutput ).toContain( "node:fs (runtime built-in)" );
    expect( sOutput ).toContain( "external-package (external package)" );
    expect( sError ).toBe( "" );
    expect( fs.readFileSync( sMapPath, "utf8" )).toBe( sMapText );
    expect( fs.readFileSync( sSource, "utf8" )).toBe( sSourceText );

    const aContext = faContextModel( sRoot );
    expect( aContext.sProblem ).toBeNull();
    const aDynamicEvidence = faDependenciesByFile( aContext.aModel ).vaUnexamined
      .find(( aEvidence ) => aEvidence.sSpecifier !== "./missing.js"
        && aEvidence.path.endsWith( "/service.js" ));
    expect( aDynamicEvidence ).toBeDefined();
    fs.writeFileSync( sMapPath, JSON.stringify({
      ...aAcceptedMap,
      reviewed_external_dependencies: [{
        path: aDynamicEvidence.path,
        line: aDynamicEvidence.nLine,
        kind: aDynamicEvidence.sKind || null,
        specifier: aDynamicEvidence.sSpecifier || null,
        reason: aDynamicEvidence.sReason,
        rationale: "Reviewed the dynamic runtime extension."
      }]
    }) );
    sOutput = "";
    expect( fzMain( [], sRoot, ( sText ) => { sOutput += sText; }, () => {} ))
      .toBe( 1 );
    expect( sOutput ).toContain( "Reviewed runtime extension boundaries" );
    expect( sOutput ).toContain( "Reviewed the dynamic runtime extension." );

    fs.writeFileSync( sMapPath, JSON.stringify({ schema_version: 1 }));
    sError = "";
    expect( fzMain( [], sRoot, () => {}, ( sText ) => { sError += sText; }))
      .toBe( 1 );
    expect( sError ).toContain( "retired per-tag module map" );

    fs.writeFileSync( sMapPath, sMapText );
    fs.writeFileSync( path.join( sRoot, "concord.json" ), "{ invalid json\n" );
    sError = "";
    expect( fzMain( [], sRoot, () => {}, ( sText ) => { sError += sText; }))
      .toBe( 2 );
    expect( sError ).toContain( "concord.json is not one JSON object" );
  }
  finally{
    if( sNoReadRoot ){ fs.rmSync( sNoReadRoot, { recursive: true, force: true }); }
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
