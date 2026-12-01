"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join( sDirRepo, "tmp",
  "spec-map-test-sidecar-" + process.pid );

const fWrite = ( sPath, sText ) => {
  const sFull = path.join( sDirFixture, sPath );
  fs.mkdirSync( path.dirname( sFull ), { recursive: true });
  fs.writeFileSync( sFull, sText );
};

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-ai27le@cd405d1
// @proves s-50dzy6@3c05a41
// @proves s-b1hxck@3d3b189
// @proves s-j8bplx@f9fb24d
// @proves s-taoc14@8ec548c
// @proves s-yurmkw@b5486a6
/* {#t-ku69v6} */ test( "a reader without inline identity markers parses and assigns identities through test sidecars", () => {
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
        )).replace( /\{#t-[^}]+\}/g, ( sMarker ) => (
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
    jest.doMock( "../scripts/languages", () => ({
      faReaders: () => new Map([[ "javascript", aLanguage ]]),
      asLanguageName: [ "javascript" ],
      faProgramForPath: () => null,
      ftMaskRust: () => [],
      fnRustBlockEnd: () => -1
    }));
    const {
      TreeReader, faAssignTestIdentity: faAssignTest, faMap, faModel, fzMain
    } = require( "../scripts/spec-map.js" );
    const reader = new TreeReader( sDirFixture, {
      vsLanguage: [ "javascript" ], vsDirIgnored: [],
      vaSuite: [{ vsDir: [ "test" ] }],
      dirs_specs: [ "specs" ], dirs_intents: [], dirs_guidance: []
    });
    const [ aTestFile ] = reader.fvaTest();
    expect( aTestFile.bSide ).toBe( true );
    const aModel = faModel({ vaSpec: [], vaTest: [ aTestFile ] });
    expect( aModel.vaTestParsed[ 0 ].vaCall[ 0 ].sUnitId ).toBe( "t-abc123" );

    const fRunAssign = () => {
      let sOutput = "";
      const cExit = fzMain(
        [ "--assign", "--cache-checksum" ], sDirFixture,
        ( sText ) => { sOutput += sText; }
      );
      return { cExit, sOutput };
    };
    fWrite( "test/side.test.js.concord", "{#t-?}\n" );
    expect( reader.fvaTest()[ 0 ].bSide ).toBe( true );
    expect( fRunAssign().cExit ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js.concord" ), "utf8"
    )).toMatch( /\{#t-[a-z0-9]{6}\}/ );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js.concord" ), "utf8"
    )).not.toContain( "{#t-?}" );

    fWrite( "test/inline.test.js", [
      "/* {#t-?} */ test( \"one\", () => {} );",
      "/* {#t-?} */ test( \"two\", () => {} );",
      ""
    ].join( "\n" ) );
    expect( fRunAssign().cExit ).toBe( 0 );
    const sInline = fs.readFileSync(
      path.join( sDirFixture, "test/inline.test.js" ), "utf8"
    );
    expect( sInline.match( /\{#t-[a-z0-9]{6}\}/g )).toHaveLength( 2 );
    expect( sInline ).not.toContain( "{#t-?}" );

    fWrite( "test/side.test.js.concord", "@implements s-abc123@1234567\n" );
    const aInvalidSide = reader.fvaTest().find(( aTest ) => (
      aTest.sPath === "test/side.test.js"
    ));
    expect( aInvalidSide.sSideProblem ).toBe(
      "test sidecars may contain only test identity markers"
    );
    expect( faMap({ vaSpec: [], vaTest: [ aInvalidSide ] })
      .vaTestIdentityBad ).toContainEqual(expect.objectContaining({
        sPath: "test/side.test.js",
        sProblem: "invalid test identity sidecar: test sidecars may contain only test identity markers"
      }));

    fWrite( "test/side.test.js.concord", "" );
    expect( fRunAssign().cExit ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js.concord" ), "utf8"
    )).toMatch( /\{#t-[a-z0-9]{6}\}/ );

    fs.rmSync( path.join( sDirFixture, "test/side.test.js.concord" ));
    expect( fRunAssign ).toThrow(
      "no test identity marker insertion is defined for test/side.test.js"
    );

    fWrite( "test/side.test.js", "test( \"one\", () => {} );\n"
      + "test( \"two\", () => {} );\n" );
    fWrite( "test/side.test.js.concord", "{#t-?}\n{#t-?}\n" );
    expect( fRunAssign().cExit ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( sDirFixture, "test/side.test.js.concord" ), "utf8"
    ).match( /\{#t-[a-z0-9]{6}\}/g )).toHaveLength( 2 );

    fWrite( "test/side.test.js", "test( \"one\", () => {} ); test( \"two\", () => {} );\n" );
    fWrite( "test/side.test.js.concord", "" );
    expect( fRunAssign ).toThrow(
      "cannot assign sidecar identities to multiple test units on one line"
    );

    expect(() => faAssignTest({ fWriteText: jest.fn() }, {
      vaTestParsed: [{
        sPath: "test/broken.test.js", sPathSidecar: "test/broken.test.js.concord",
        sText: "test()\n", sTextTarget: "test()\n", bSide: true,
        vnLineMap: [ null, 1 ], vaOverlayDirective: [],
        vaCall: [{
          sKind: "test", sFirstLine: 1, nFirstLine: 1, nLine: 0,
          nStart: 0, nEnd: 6, sLegacyUnitId: "tu-broken",
          vaIdentity: [{ sId: "t-?", bWell: false, bSide: true, nLine: 1 }]
        }]
      }]
    }, { fsId: () => "t-new123" })).toThrow(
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
