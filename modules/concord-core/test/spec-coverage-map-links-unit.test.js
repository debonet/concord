"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { LinkReader } = require( "../scripts/spec-coverage-map.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "spec-coverage-map-links-" + process.pid
);
const sStatement = "The widget has a blue background.";
const sHashStatement = fsHashForText( sStatement );

const fWrite = ( sPathRel, sText ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

beforeEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.mkdirSync( sDirFixture, { recursive: true });
  fs.mkdirSync( path.join( sDirFixture, "intent" ), { recursive: true });
  fWrite( "concord.json", JSON.stringify({
    name: "Coverage link reader fixture",
    spec_directories: [ "specs" ],
    intent_directories: [ "intent" ],
    suites: [{ name: "unit", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "test" ],
    ignored_directories: [],
    record_file: "test/record.jsonl"
  }) + "\n" );
  fWrite( "specs/widget.md", "# Widget\n\n"
    + "* {#s-aaaaaa <arch} " + sStatement + "\n" );
});

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

// @proves s-ul3cij
/* {#ut-pup8zc} */ test( "LinkReader resolves current test proofs instead of stale measurement proofs", () => {
  const aRead = new ConfigReader( sDirFixture ).faConfig();
  expect( aRead.sProblem ).toBe( null );
  const sTestHeader = "/* {#ut-fixtur} */ test( \"widget\", () => {} );\n";
  fWrite( "test/widget.test.js", sTestHeader );
  const aBefore = new LinkReader( sDirFixture, aRead.aConfig ).faLinks()
    .aModel.vaCallTest.find(( aCall ) => aCall.sPath === "test/widget.test.js" );
  expect( aBefore.vaStmtCounted.map(( aMarker ) => aMarker.sId )).not.toContain(
    "s-aaaaaa"
  );

  fWrite( "test/widget.test.js", "// @proves s-aaaaaa@" + sHashStatement + "\n"
    + sTestHeader );
  const aCurrent = new LinkReader( sDirFixture, aRead.aConfig ).faLinks()
    .aModel.vaCallTest.find(( aCall ) => aCall.sPath === "test/widget.test.js" );
  expect( aCurrent.vaStmtCounted.map(( aMarker ) => aMarker.sId )).toContain(
    "s-aaaaaa"
  );
});
