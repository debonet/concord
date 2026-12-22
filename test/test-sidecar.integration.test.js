"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fWriteConcord } = require( "./concord-fixture.js" );
const { faOverlay } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/concord-overlay.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join( sDirRepo, "tmp",
  "concord-test-sidecar-" + process.pid );

const fWrite = ( sPath, sText ) => {
  const sFull = path.join( sDirFixture, sPath );
  fs.mkdirSync( path.dirname( sFull ), { recursive: true });
  fs.writeFileSync( sFull, sText );
};

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-ai27le
// @proves s-50dzy6
// @proves s-5hx2m3
// @proves s-04499s
// @proves s-t5x4n8
/* {#it-ku69v6} */ test( "a reader without inline identity markers parses and assigns identities through test sidecars", () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture, {
    languages: [ "javascript" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    read_directories: [ "test" ], ignored_directories: []
  });
  fWrite( "test/side.test.js", "test( \"works\", () => {} );\n" );
  fWrite( "test/side.test.js.concord", "{#t-abc123}\n" );

  jest.isolateModules(() => {
    let bReaderAvailable = true;
    const aLanguage = {
      sName: "javascript",
      vsExtension: [ ".js" ],
      vsTestSuffix: [ "js" ],
      fbCanReadPath: ( sPath ) => bReaderAvailable && sPath.endsWith( ".js" ),
      fbIsTestPath: ( sPath ) => sPath.endsWith( ".test.js" ),
      fbHasTestFiles: () => true,
      faSource: ( sText ) => ({
        sMasked: sText.replace( /\/\/[^\n]*/g, ( sComment ) => (
          " ".repeat( sComment.length )
        )).replace( /\{#(?:ut|it|t)-[^}]+\}/g, ( sMarker ) => (
          " ".repeat( sMarker.length )
        )),
        asnComment: new Set(Array.from( sText.matchAll( /\/\//g ), ( vs ) => (
          vs.index
        )))
      }),
      fsDirectiveLine: ( sLine ) => {
        if( sLine.includes( "@spec" )){ bReaderAvailable = false;}
        return sLine;
      },
      faHeader: () => ({ nLineCode: 0, nLineDoc: 0 }),
      freCallWrapper: () => null,
      fvaFollows: () => [],
      fvaCodeReference: () => [],
      ftComments: ( aFile ) => [
        Array.from( aFile.sText.matchAll( /\/\//g ), ( vaMatch ) => vaMatch.index ),
        Array.from( aFile.sText.matchAll( /\/\*/g ), ( vaMatch ) => vaMatch.index )
      ],
      fvaTestUnit: ( aSource ) => {
        return Array.from( aSource.sText.matchAll( /\btest\s*\(/g ), ( vs ) => ({
          sKind: "test", sName: "works",
          sBody: aSource.sText.slice( vs.index ),
          nStart: vs.index, nEnd: aSource.sText.length,
          nLine: aSource.sText.slice( 0, vs.index ).split( "\n" ).length - 1
        }));
      }
    };
    jest.doMock( "../modules/module-4a54c738331d3656/scripts/languages", () => ({
      faReaders: () => new Map([[ "javascript", aLanguage ]]),
      asLanguageName: [ "javascript" ],
      faProgramForPath: () => null,
      ftMaskRust: () => [],
      fnRustBlockEnd: () => -1
    }));
    const { faModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/relationship-index.js" );
const { faContextModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js" );
    const { faAssignTestIdentity: faAssignTest } = require(
      "../modules/module-df1928771e9f36ba/scripts/test-identity-remapping.js"
    );
    const { fvaTestIdentityBad } = require(
      "../modules/module-df1928771e9f36ba/project-index/scripts/test-identity-analysis.js"
    );
    const { fzMain } = require( "../modules/module-df1928771e9f36ba/scripts/remap.js" );
    const { reader } = faContextModel( sDirFixture, {
      bUseParseCache: false
    });
    const [ aTestFile ] = reader.fvaTest();
    expect( aTestFile.bSide ).toBe( true );
    const aModel = faModel({ vaSpec: [], vaTest: [ aTestFile ] });
    expect( aModel.vaTestParsed[ 0 ].vaCall[ 0 ].sUnitId ).toBe( "t-abc123" );

    const fRunAssign = () => {
      let sOutput = "";
      const cExit = fzMain(
        [], sDirFixture,
        ( sText ) => { sOutput += sText; }
      );
      return { cExit, sOutput };
    };
    fWrite( "test/side.test.js.concord", "{#ut-?}\n" );
    expect( reader.fvaTest()[ 0 ].bSide ).toBe( true );
    const aAssignedSide = fRunAssign();
    expect( aAssignedSide.cExit ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js.concord" ), "utf8"
    )).toMatch( /\{#ut-[a-z0-9]{6}\}/ );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js.concord" ), "utf8"
    )).not.toContain( "{#ut-?}" );

    fWrite( "test/inline.test.js", [
      "/* {#ut-?} */ test( \"one\", () => {} );",
      "/* {#ut-?} */ test( \"two\", () => {} );",
      ""
    ].join( "\n" ) );
    expect( fRunAssign().cExit ).toBe( 0 );
    const sInline = fs.readFileSync(
      path.join( sDirFixture, "test/inline.test.js" ), "utf8"
    );
    expect( sInline.match( /\{#ut-[a-z0-9]{6}\}/g )).toHaveLength( 2 );
    expect( sInline ).not.toContain( "{#ut-?}" );

    bReaderAvailable = true;
    fWrite( "test/side.test.js.concord", "{#t-abc123 kind=unknown}\n" );
    const aInvalidSide = reader.fvaTest().find(( aTest ) => (
      aTest.sPath === "test/side.test.js"
    ));
    expect( aInvalidSide.sSideProblem ).toBeUndefined();
    expect( fvaTestIdentityBad(
      faModel({ vaSpec: [], vaTest: [ aInvalidSide ] })
    )).toContainEqual(expect.objectContaining({
        sPath: "test/side.test.js",
        sProblem: "malformed test identity marker {#t-abc123 kind=unknown}"
      }));

    fWrite( "test/side.test.js.concord", [
      "--- a/test/side.test.js",
      "+++ b/test/side.test.js",
      "@@ -0,0 +1,2 @@",
      "+@------",
      "+{#ut-abc123}",
      ""
    ].join( "\n" ));
    const aSeparatorInTestSidecar = reader.fvaTest().find(( aTest ) => (
      aTest.sPath === "test/side.test.js"
    ));
    expect( aSeparatorInTestSidecar.sSideProblem )
      .toBe( "test sidecars may contain only test identity markers" );

    fWrite( "test/side.test.js.concord", "" );
    expect( fRunAssign().cExit ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js.concord" ), "utf8"
    )).toBe( "" );

    fs.rmSync( path.join( sDirFixture, "test/side.test.js.concord" ));
    expect( fRunAssign().cExit ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js" ), "utf8"
    )).toBe( "test( \"works\", () => {} );\n" );

    fWrite( "test/side.test.js", "test( \"one\", () => {} );\n"
      + "test( \"two\", () => {} );\n" );
    fWrite( "test/side.test.js.concord", [
      "--- a/test/side.test.js", "+++ b/test/side.test.js",
      "@@ -0,0 +1,1 @@", "+{#ut-?}",
      "@@ -1,0 +3,1 @@", "+{#ut-?}", ""
    ].join( "\n" ));
    const aAssignedBoth = fRunAssign();
    expect( aAssignedBoth.cExit ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js.concord" ), "utf8"
    ).match( /\{#ut-[a-z0-9]{6}\}/g )).toHaveLength( 2 );

    fWrite( "test/side.test.js", "test( \"one\", () => {} ); test( \"two\", () => {} );\n" );
    fWrite( "test/side.test.js.concord", "" );
    expect( fRunAssign().cExit ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js.concord" ), "utf8"
    )).toBe( "" );

    expect(() => faAssignTest({
      faLanguageForPath: () => null, fWriteText: jest.fn()
    }, {
      vaTestParsed: [{
        sPath: "test/broken.test.js", sPathSidecar: "test/broken.test.js.concord",
        sText: "test()\n", sTextTarget: "test()\n", bSide: true,
        vnLineMap: [ null, 1 ], vaOverlayDirective: [],
        vaCall: [{
          sKind: "test", sFirstLine: 1, nFirstLine: 1, nLine: 0,
          nStart: 0, nEnd: 6, sLegacyUnitId: "tu-broken",
          vaIdentity: [{ sId: "ut-?", sKind: "unit", bLegacy: false,
            bWell: false, bSide: true, nLine: 1 }]
        }]
      }]
    }, { fsId: () => "ut-new123" })).toThrow(
      "test identity sidecar marker lost its source line"
    );

    fWrite( "specs/owned.md", "* {#s-owned1 <arch} Owned behavior.\n" );
    fWrite( "test/owner.test.js", "// @spec specs/owned.md\n"
      + "test( \"owned\", () => {} );\n" );
    const aOwnerModel = faModel({
      vaSpec: [],
      vaTest: reader.fvaTest().filter(( aTest ) => (
        aTest.sPath === "test/owner.test.js"
      ))
    });
    expect( aOwnerModel.vaTestParsed[ 0 ].vaOwner[ 0 ].aCall ).not.toBeNull();
  });
});
