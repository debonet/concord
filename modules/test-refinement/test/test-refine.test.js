// @follows g-9oairi@c2a5938
// @follows g-apg0af@7eb220b
// @follows g-guwa0x@4b779e3
// @follows g-ardoie@9d61865
// @follows g-w33h0o@58a7e80
// @follows g-jg8wve@23ec2a9
// @follows g-gzwup4@de19b10
// @follows g-2o6dic@3c837a4
// @follows g-mxnv5l@ec78eb1
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { fvaCandidate, fsReviewId } = require( "../scripts/test-refine.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = path.join( sDirRepo, "tmp", "test-refine-" + process.pid );
const sDirAdopting = path.join(
  sDirRepo, "tmp", "test-refine-adopting-" + process.pid
);
const sPathConcord = path.join( sDirRepo, "bin", "concord" );
const fsRun = ( ...vsArg ) => spawnSync(
  process.execPath, [ sPathConcord, "test-refine", ...vsArg ],
  { cwd: sDirFixture, encoding: "utf8" }
);
const fWrite = ( sRel, sText ) => {
  const sPath = path.join( sDirFixture, sRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

beforeEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.rmSync( sDirAdopting, { recursive: true, force: true });
  fs.mkdirSync( sDirFixture, { recursive: true });
  fWrite( "concord.json", JSON.stringify({
    name: "test-refine fixture",
    suites: [{ name: "unit", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "src" ],
    ignored_directories: [],
    record_file: "tmp/record.json"
  }) + "\n" );
  const sOne = "Input one returns its expected result.";
  const sTwo = "Input two returns its expected result.";
  fWrite( "specs/a.md", [
    "# Test refinement fixture", "", "Statement ids: complete", "",
    "## Behavior", "",
    `* {#s-rf0001} ${sOne}`,
    "",
    `* {#s-rf0002} ${sTwo}`,
    ""
  ].join( "\n" ));
  fWrite( "test/a.test.js", [
    "// @spec specs/a.md",
    `// @proves s-rf0001@${fsHashForText( sOne )}`,
    `// @proves s-rf0002@${fsHashForText( sTwo )}`,
    "/* {#ut-" + "refine} */ test( \"both inputs\", () => { expect( 1 ).toBe( 1 ); expect( 2 ).toBe( 2 ); } );",
    ""
  ].join( "\n" ));
  fWrite( "src/a.js", [
    `// @implements s-rf0001@${fsHashForText( sOne )}`,
    `// @implements s-rf0002@${fsHashForText( sTwo )}`,
    "function handleInputs(){ return true; }",
    ""
  ].join( "\n" ));
});

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.rmSync( sDirAdopting, { recursive: true, force: true });
});

describe( "test-refine", () => {
  // @proves s-hwbgwq
  // @proves s-lw15dh
  /* {#ut-6p420r} */ test( "orders candidates by path, source line, and review id", () => {
    const aContext = faContextModel( sDirFixture );
    const aModel = aContext.aModel;
    const vaRef = [
      { sId: "s-rf0001", sPath: "src/a.js", nSourceStartLine: 3,
        nSourceEndLine: 5, bFileWide: false },
      { sId: "s-rf0002", sPath: "src/a.js", nSourceStartLine: 3,
        nSourceEndLine: 6, bFileWide: false },
      { sId: "s-rf0001", sPath: "src/a.js", nSourceStartLine: 1,
        nSourceEndLine: 2, bFileWide: false },
      { sId: "s-rf0001", sPath: "src/z.js", nSourceStartLine: 1,
        nSourceEndLine: 2, bFileWide: false }
    ];
    aModel.aLines.vaNoTestUnit = vaRef;
    aModel.aLines.vaImplements = vaRef;
    aModel.vaCode.push({ sPath: "src/z.js", sText: "const z = true;\n" });

    const vaCandidate = fvaCandidate( aModel );
    expect( vaCandidate.map(( aCandidate ) => aCandidate.code_file ))
      .toEqual([ "src/a.js", "src/a.js", "src/a.js", "src/z.js" ]);
    expect( vaCandidate.map(( aCandidate ) => aCandidate.first_line ))
      .toEqual([ 1, 3, 3, 1 ]);
    expect( vaCandidate.every(( aCandidate ) => (
      aCandidate.scope === "source-region"
    ))).toBe( true );
    expect( vaCandidate[ 1 ].review_id.localeCompare(
      vaCandidate[ 2 ].review_id
    )).toBeLessThan( 0 );
  });

  // @proves s-t0cf5b
  /* {#ut-4kvf1l} */ test( "review identity includes path, boundaries, and sorted statement ids", () => {
    const aIdentity = {
      code_file: "src/a.js",
      first_line: 3,
      last_line: 5,
      implemented_statements: [ { id: "s-rf0001" }, { id: "s-rf0002" } ]
    };
    const sReviewId = fsReviewId( aIdentity );
    expect( fsReviewId({ ...aIdentity,
      implemented_statements: aIdentity.implemented_statements.slice().reverse()
    })).toBe( sReviewId );
    expect( fsReviewId({ ...aIdentity, code_file: "src/b.js" }))
      .not.toBe( sReviewId );
    expect( fsReviewId({ ...aIdentity, first_line: 4 })).not.toBe( sReviewId );
    expect( fsReviewId({ ...aIdentity, last_line: 6 })).not.toBe( sReviewId );
    expect( fsReviewId({ ...aIdentity,
      implemented_statements: [ { id: "s-rf0001" } ]
    })).not.toBe( sReviewId );
  });

  // @proves s-ll0bzw
  // @proves s-dsl00i
  // @proves s-t0cf5b
  // @proves s-3flano
  /* {#ut-vkok95} */ test( "counts one source region even when multiple implemented statements lack test links", () => {
    const aContext = faContextModel( sDirFixture );
    expect( aContext.sProblem ).toBeNull();
    const aModel = aContext.aModel;
    expect( aModel.vaCode.map(( aFile ) => aFile.sPath )).toContain( "src/a.js" );
    expect( aModel.aLines.vaImplements ).toHaveLength( 2 );
    expect( aModel.aLines.vaNoTestUnit ).toHaveLength( 2 );
    const vaCandidate = fvaCandidate( aModel );
    expect( fvaCandidate( aModel )[ 0 ].review_id ).toBe( vaCandidate[ 0 ].review_id );
    expect( vaCandidate ).toHaveLength( 1 );
    expect( vaCandidate[ 0 ].implemented_statements.map(( aStmt ) => aStmt.id ))
      .toEqual([ "s-rf0001", "s-rf0002" ]);
    expect( vaCandidate[ 0 ].uncovered_statements.map(( aStmt ) => aStmt.id ))
      .toEqual([ "s-rf0001", "s-rf0002" ]);
    expect( vaCandidate[ 0 ].candidate_test_units ).toHaveLength( 1 );
    expect( vaCandidate[ 0 ].candidate_test_units[ 0 ]).toEqual({
      target: "#ut-refine",
      identity_status: "valid",
      test_kind: "unit",
      file: "test/a.test.js",
      first_line: 4,
      last_line: 4,
      source: "/* {#ut-" + "refine} */ test( \"both inputs\", () => "
        + "{ expect( 1 ).toBe( 1 ); expect( 2 ).toBe( 2 ); } );",
      proves: [
        {
          id: "s-rf0001",
          text: "Input one returns its expected result.",
          file: "specs/a.md",
          line: 7
        },
        {
          id: "s-rf0002",
          text: "Input two returns its expected result.",
          file: "specs/a.md",
          line: 9
        }
      ]
    });

    const aMissingIdModel = {
      ...aModel,
      vaTestParsed: aModel.vaTestParsed.map(( aTest ) => ({
        ...aTest,
        vaCall: aTest.vaCall.map(( aCall ) => ({
          ...aCall, sUnitId: null, vaIdentity: []
        }))
      }))
    };
    const aMissingCandidate = fvaCandidate( aMissingIdModel )[ 0 ];
    expect( aMissingCandidate.candidate_test_units[ 0 ]).toMatchObject({
      target: null,
      identity_status: "missing",
      test_kind: null,
      file: "test/a.test.js",
      first_line: 4,
      last_line: 4
    });
    expect( JSON.stringify( aMissingCandidate )).not.toContain( "#null" );

    const aInvalidIdModel = {
      ...aModel,
      vaTestParsed: aModel.vaTestParsed.map(( aTest ) => ({
        ...aTest,
        vaCall: aTest.vaCall.map(( aCall ) => ({
          ...aCall, sUnitId: null,
          vaIdentity: [{ sId: "t-?", bWell: false }]
        }))
      }))
    };
    const aInvalidCandidate = fvaCandidate( aInvalidIdModel )[ 0 ];
    expect( aInvalidCandidate.candidate_test_units[ 0 ]).toMatchObject({
      target: null,
      identity_status: "invalid",
      test_kind: null,
      file: "test/a.test.js",
      first_line: 4,
      last_line: 4
    });
    expect( JSON.stringify( aInvalidCandidate )).not.toContain( "#null" );

    const aMixedCoverageModel = {
      ...aModel,
      aLines: {
        ...aModel.aLines,
        vaNoTestUnit: [ { ...aModel.aLines.vaNoTestUnit[ 0 ], sId: null } ]
      }
    };
    aMixedCoverageModel.aLines.vaNoTestUnit = [
      aModel.aLines.vaNoTestUnit[ 1 ]
    ];
    const aMixedCandidate = fvaCandidate( aMixedCoverageModel )[ 0 ];
    expect( aMixedCandidate.implemented_statements.map(( aStmt ) => aStmt.id ))
      .toEqual([ "s-rf0001", "s-rf0002" ]);
    expect( aMixedCandidate.uncovered_statements.map(( aStmt ) => aStmt.id ))
      .toEqual([ "s-rf0002" ]);
    expect( aMixedCandidate.candidate_test_units[ 0 ].proves.map(( aStmt ) => aStmt.id ))
      .toEqual([ "s-rf0001", "s-rf0002" ]);
  });

  // @proves s-9wsgt4
  // @proves s-yvj3ha
  // @proves s-tjult6
  // @proves s-yedf9w
  // @proves s-ww297v
  // @proves s-ll0bzw
  // @proves s-q45siv
  // @proves s-jzskz4
  /* {#ut-5cf5tq} */ test( "always returns the global master command in the source checkout", () => {
    fWrite( "package.json", JSON.stringify({ name: "@debonet/concord" }) );
    const { fzMain } = require( "../scripts/test-refine.js" );
    const fRunMain = ( vsArg, sRoot = sDirFixture ) => {
      let sOut = "";
      let sErr = "";
      const nExit = fzMain( vsArg, sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; } );
      return { nExit, sOut, sErr };
    };
    const aLocal = fRunMain([ "--next" ]);
    const sOut = aLocal.sOut;
    const nExit = aLocal.nExit;
    expect( nExit ).toBe( 0 );
    const aLocalCandidate = JSON.parse( sOut );
    expect( aLocalCandidate.next_command ).toMatch( /^concord / );
    expect( aLocalCandidate.instructions ).toContain(
      "#ut- only when a test verifies exactly one implementation region"
    );
    expect( aLocalCandidate.instructions ).toContain(
      "#it- when it intentionally spans regions or modules"
    );

    expect( fRunMain([ "--bad" ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", "x/2" ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", null ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", "0/2" ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", "2/1" ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", "1/1" ]).sOut.trim())
      .toBe( "1" );
    expect( JSON.parse( fRunMain([
      "--next", "--shard", "1/1"
    ]).sOut ).next_command ).toMatch( /^concord diagnostics &&/ );

    const aCandidate = fvaCandidate(
      faContextModel( sDirFixture ).aModel
    )[ 0 ];
    const sHash = crypto.createHash( "sha256" )
      .update( aCandidate.review_id, "utf8" ).digest( "hex" );
    const nCandidateShard = Number( BigInt( "0x" + sHash ) % 2n + 1n );
    const nOtherShard = nCandidateShard === 1 ? 2 : 1;
    const aNoCandidate = fRunMain([
      "--next", "--shard", `${nOtherShard}/2`
    ]);
    expect( JSON.parse( aNoCandidate.sOut )).toMatchObject({
      available: false,
      shard: `${nOtherShard}/2`,
      remaining_count: 0,
      next_command: null
    });

    fs.cpSync( sDirFixture, sDirAdopting, { recursive: true });
    fs.writeFileSync( path.join( sDirAdopting, "package.json" ),
      JSON.stringify({ name: "an-adopting-project" }) );
    const aAdoptingDirect = fRunMain([ "--next" ], sDirAdopting );
    expect( JSON.parse( aAdoptingDirect.sOut ).next_command )
      .toMatch( /^concord diagnostics && concord migrate test-refine --next$/ );

    fWrite( "package.json", JSON.stringify({ name: "an-adopting-project" }) );
    const aAdopting = fsRun( "--next" );
    expect( aAdopting.status ).toBe( 0 );
    expect( JSON.parse( aAdopting.stdout ).next_command )
      .toMatch( /^concord diagnostics && concord migrate test-refine --next$/ );

    fWrite( "concord.json", "{ malformed\n" );
    const aDirectBadSettings = fRunMain([ "--count" ]);
    expect( aDirectBadSettings.nExit ).toBe( 2 );
    expect( aDirectBadSettings.sErr ).toMatch( /concord migrate test-refine/ );

    fWrite( "concord.json", JSON.stringify({
      name: "test-refine fixture",
      suites: [{ name: "unit", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "src" ],
      ignored_directories: [],
      record_file: "tmp/record.json"
    }) + "\n" );
    fWrite( "src/a.js", [
      `// @implements s-rf0001@${fsHashForText( "Input one returns its expected result." )}`,
      `// @implements s-rf0002@${fsHashForText( "Input two returns its expected result." )}`,
      "// @tested-by #ut-refine",
      "function handleInputs(){ return true; }",
      ""
    ].join( "\n" ));
    expect( JSON.parse( fRunMain([ "--next" ]).sOut )).toMatchObject({
      available: false, shard: null, remaining_count: 0, next_command: null
    });

    const nWithoutPackage = fzMain( [ "--bad" ],
      path.join( sDirFixture, "without-package" ), () => {}, () => {} );
    expect( nWithoutPackage ).toBe( 2 );
  });
});
