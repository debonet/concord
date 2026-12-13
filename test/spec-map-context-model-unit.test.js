"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/spec-map-index.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );
const sRoot = path.join( __dirname, "..", "tmp", "context-model-unit" );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec specs/context.md
// @proves s-n9ifqc
// @proves s-abvpic
/* {#ut-zhg9i0} */ test( "loads Concord artifacts from the supplied project root", () => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "test", "src" ],
    ignored_directories: [ "node_modules" ]
  });
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.writeFileSync(
    path.join( sRoot, "specs", "project.md" ),
    "# Project\n\n* {#s-prj001} Loaded from this project.\n"
  );
  const sTestText = 'test( "project test", () => {} );\n';
  fs.writeFileSync( path.join( sRoot, "test", "project.test.js" ), sTestText );
  fs.writeFileSync( path.join( sRoot, "src", "project.js" ), "const project = true;\n" );

  const aContext = faContextModel( sRoot );

  expect( aContext.sProblem ).toBe( null );
  expect( aContext.reader.fvaSpec().map(( aFile ) => aFile.sPath ))
    .toContain( "specs/project.md" );
  expect( aContext.aModel.vaMarker.map(( aMarker ) => aMarker.sId ))
    .toContain( "s-prj001" );
  expect( aContext.aModel.vaTestParsed ).toMatchObject([{
    sPath: "test/project.test.js",
    sText: sTestText
  }]);
  expect( aContext.aModel.vaCode.map(( aFile ) => aFile.sPath ))
    .toContain( "src/project.js" );

  fs.writeFileSync( path.join( sRoot, "concord.json" ), "{ malformed\n" );
  const aMalformed = faContextModel( sRoot );
  expect( aMalformed.sProblem ).toMatch( /concord\.json/ );
  expect( aMalformed.aModel ).toBeUndefined();

  fs.rmSync( sRoot, { recursive: true, force: true });
});
