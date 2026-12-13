"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { TreeReader } = require( "../scripts/spec-map-index.js" );

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "..", "tmp", "spec-map-observation-input-unit-" )
);

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

const fWrite = ( sPath, sText ) => {
  const sPathFull = path.join( sDirRoot, sPath );
  fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
  fs.writeFileSync( sPathFull, sText );
};

// @proves s-h01tkj
/* {#ut-o74i8b} */ test( "collects the declared observation sources and readable code files", () => {
  fWrite( "notes/observations.md", "observation source\n" );
  fWrite( "AGENTS.md", "rules source\n" );
  fWrite( "src/app.js", "// code source\n" );
  fWrite( "test/app.test.js", "// test source\n" );
  fWrite( "ignored/hidden.js", "// ignored source\n" );
  fWrite( "other/hidden.js", "// undeclared source\n" );

  const aReader = new TreeReader( sDirRoot, {
    sPathObservations: "notes/observations.md",
    vsPathRules: [ "AGENTS.md", "MISSING.md" ],
    vsDirRead: [ "src" ],
    vsDirIgnored: [ "ignored" ],
    vsLanguage: [ "javascript" ],
    vaSuite: [{ name: "root", vsDir: [ "test" ] }]
  }, null );

  const aInput = aReader.faObservationInput();
  expect( aInput.sPathObs ).toBe( "notes/observations.md" );
  expect( aInput.sTextObs ).toBe( "observation source\n" );
  expect( aInput.vaRules ).toEqual([
    { sPath: "AGENTS.md", sText: "rules source\n" },
    { sPath: "MISSING.md", sText: null }
  ]);
  expect( aInput.vaCode.map(( aFile ) => [ aFile.sPath, aFile.sText ] )).toEqual([
    [ "src/app.js", "// code source\n" ],
    [ "test/app.test.js", "// test source\n" ]
  ]);
});
