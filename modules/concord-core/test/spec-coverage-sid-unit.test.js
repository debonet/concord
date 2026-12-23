"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { fsSha1 } = require( "../scripts/spec-coverage-collect.js" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const { fzSid } = require( "../scripts/spec-coverage-query.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRoot = path.join( __dirname, "..", "tmp",
  `spec-coverage-sid-unit-${process.pid}` );
const sStatement = "The widget has a blue background.";
const sSource = "const widget = \"blue\";\n";
const sTest = "// @proves s-aaaaaa@" + fsHashForText( sStatement ) + "\n"
  + "/* {#ut-bbcccc} */ test( \"widget is blue\", () => {} );\n";

const fWrite = ( sPathRel, sText ) => {
  const sPath = path.join( sDirRoot, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

beforeEach(() => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDirRoot, "intent" ), { recursive: true });
  fWriteConcord( sDirRoot, {
    spec_directories: [ "specs" ],
    intent_directories: [ "intent" ],
    read_directories: [ "specs", "test" ],
    ignored_directories: [],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    coverage: {
      runs: [{ name: "root", directory: "." }],
      commands_before: [],
      source_directories: [ "src" ],
      review_file: "spec-coverage-review.md"
    }
  });
  fWrite( "specs/widget.md", "# Widget\n\n"
    + "* {#s-aaaaaa <arch} " + sStatement + "\n"
    + "* {#s-nottst <arch} The widget rejects a missing test.\n"
    + "* {#s-dupdup <arch} First duplicate.\n"
    + "* {#s-dupdup <arch} Second duplicate.\n" );
  fWrite( "src/widget.js", sSource );
  fWrite( "test/widget.test.js", sTest );
});

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-q18fnp
// @proves s-lhwdqe
// @proves s-f8r3w6
// @proves s-8v5k2d
/* {#ut-mld9ku} */ test( "--sid prints impact and rejects absent or duplicate ids", () => {
  const aConfigRead = new ConfigReader( sDirRoot ).faConfig();
  expect( aConfigRead.sProblem ).toBe( null );
  const aConfig = aConfigRead.aConfig;
  const vaOut = [];
  const vaErr = [];
  const aCtx = {
    sDirRoot,
    aConfig,
    fWrite: ( s ) => vaOut.push( s ),
    fWriteErr: ( s ) => vaErr.push( s )
  };
  const aMeasurement = {
    sGranularity: "test",
    sRevision: "abc1234",
    bDirty: false,
    sTime: "2026-12-09T12:00:00.000Z",
    aSuite: { root: { cPassed: 1, cFailed: 0, cSkipped: 0 } },
    vaUnit: [{
      sSuite: "root",
      sPathTest: "test/widget.test.js",
      sName: null,
      nSourceLine: null,
      nSourceColumn: null,
      vnLineFrame: [],
      bAttributionIncomplete: false
    }],
    aTestFile: { "test/widget.test.js": { sHash: fsSha1( sTest ) } },
    aFile: { "src/widget.js": { sHash: fsSha1( sSource ) } },
    vaRegion: [{
      sPath: "src/widget.js",
      nFirst: 1,
      nLast: 1,
      sHash: "abcdef0",
      vnUnit: [ 0 ]
    }]
  };

  expect( fzSid( aCtx, aMeasurement, "s-aaaaaa" )).toBe( 0 );
  expect( vaErr ).toEqual([]);
  expect( vaOut.join( "" )).toContain(
    "specs/widget.md:3  s-aaaaaa  The widget has a blue background."
  );
  expect( vaOut.join( "" )).toContain( "tests proving it (1):" );
  expect( vaOut.join( "" )).toContain( "src/widget.js:1-1" );
  expect( vaOut.join( "" )).not.toMatch( /s-aaaaaa@[a-f0-9]{7}/ );

  vaOut.length = 0;
  expect( fzSid( aCtx, aMeasurement, "s-nottst" )).toBe( 1 );
  expect( vaOut.join( "" )).toContain( "no test proves s-nottst\n" );

  vaOut.length = 0;
  expect( fzSid( aCtx, aMeasurement, "s-zzzzzz" )).toBe( 1 );
  expect( vaOut ).toEqual([]);
  expect( vaErr.join( "" )).toBe(
    "spec-coverage: no spec marks s-zzzzzz\n"
  );

  vaErr.length = 0;
  expect( fzSid( aCtx, aMeasurement, "s-dupdup" )).toBe( 1 );
  expect( vaOut ).toEqual([]);
  expect( vaErr.join( "" )).toBe(
    "spec-coverage: s-dupdup is marked at 2 places\n"
  );
});
