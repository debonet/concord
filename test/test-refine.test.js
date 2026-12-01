// @follows g-9oairi@c2a5938
// @follows g-apg0af@7eb220b
// @follows g-guwa0x@83e33a8
// @follows g-ardoie@ecde84c
// @follows g-w33h0o@58a7e80
// @follows g-jg8wve@23ec2a9
// @follows g-gzwup4@27859b4
// @follows g-2o6dic@3c837a4
// @follows g-mxnv5l@ec78eb1
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const { faContextModel, fsHashForText } = require( "../scripts/spec-map.js" );
const { fvaCandidate, fsReviewId } = require( "../scripts/test-refine.js" );

const sDirRepo = path.join( __dirname, ".." );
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
    "/* {#t-" + "refine} */ test( \"both inputs\", () => { expect( 1 ).toBe( 1 ); expect( 2 ).toBe( 2 ); } );",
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
  // @proves s-hwbgwq@3ff2358
  /* {#t-6p420r} */ test( "orders candidates by path, source line, and review id", () => {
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
    expect( vaCandidate[ 1 ].review_id.localeCompare(
      vaCandidate[ 2 ].review_id
    )).toBeLessThan( 0 );
  });

  // @proves s-t0cf5b@fd3919b
  /* {#t-4kvf1l} */ test( "review identity includes path, boundaries, and sorted statement ids", () => {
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

  // @proves s-dinlgw@093cdff
  // @proves s-lw15dh@bf1d503
  /* {#t-87ox3z} */ test( "reports completion at source-region file boundaries", () => {
    const sThree = "A later region returns its own result.";
    fWrite( "specs/a.md", [
      "# Test refinement fixture", "", "Statement ids: complete", "",
      "## Behavior", "",
      "* {#s-rf0001} Input one returns its expected result.", "",
      "* {#s-rf0002} Input two returns its expected result.", "",
      `* {#s-rf0003} ${sThree}`, ""
    ].join( "\n" ));
    fWrite( "src/a.js", [
      '"use strict";',
      `// @implements s-rf0001@${fsHashForText( "Input one returns its expected result." )}`,
      `// @implements s-rf0002@${fsHashForText( "Input two returns its expected result." )}`,
      "function handleInputs(){ return true; }", "",
      `// @implements s-rf0003@${fsHashForText( sThree )}`,
      "function handleLaterRegion(){ return false; }", ""
    ].join( "\n" ));

    fs.cpSync( sDirFixture, sDirAdopting, { recursive: true });
    fs.writeFileSync( path.join( sDirAdopting, "package.json" ),
      JSON.stringify({ name: "an-adopting-project" }) );
    const { fzMain } = require( "../scripts/test-refine.js" );
    let sDirectOut = "";
    const nDirectExit = fzMain([ "--next" ], sDirAdopting,
      ( s ) => { sDirectOut += s; }, () => {} );
    expect( nDirectExit ).toBe( 0 );
    expect( JSON.parse( sDirectOut )).toMatchObject({
      file_remaining_count: 1,
      file_complete: false,
      next_command: "concord migrate test-refine --next"
    });

    const aFirst = JSON.parse( fsRun( "--next" ).stdout );
    expect( aFirst.candidate.scope ).toBe( "source-region" );
    expect( aFirst.candidate.implemented_statements.map(( aStmt ) => aStmt.id ))
      .toEqual([ "s-rf0001", "s-rf0002" ]);
    expect( aFirst.candidate.source ).toContain( "handleInputs" );
    expect( aFirst.candidate.source ).not.toContain( "handleLaterRegion" );
    expect( aFirst.file_remaining_count ).toBe( 1 );
    expect( aFirst.file_complete ).toBe( false );
    expect( aFirst.next_command ).toBe( "concord migrate test-refine --next" );

    fWrite( "src/a.js", [
      '"use strict";',
      `// @implements s-rf0001@${fsHashForText( "Input one returns its expected result." )}`,
      `// @implements s-rf0002@${fsHashForText( "Input two returns its expected result." )}`,
      "// @tested-by #t-refine",
      "function handleInputs(){ return true; }", "",
      `// @implements s-rf0003@${fsHashForText( sThree )}`,
      "function handleLaterRegion(){ return false; }", ""
    ].join( "\n" ));
    const aLast = JSON.parse( fsRun( "--next" ).stdout );
    expect( aLast.candidate.implemented_statements.map(( aStmt ) => aStmt.id ))
      .toEqual([ "s-rf0003" ]);
    expect( aLast.file_remaining_count ).toBe( 0 );
    expect( aLast.file_complete ).toBe( true );
    expect( aLast.next_command ).toBe(
      "concord diagnostics && concord migrate test-refine --next"
    );
  });

  // @proves s-ll0bzw@90c89b9
  // @proves s-dsl00i@4aea063
  // @proves s-t0cf5b@fd3919b
  /* {#t-vkok95} */ test( "counts one source region even when multiple implemented statements lack test links", () => {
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
      target: "#t-refine",
      identity_status: "valid",
      file: "test/a.test.js",
      first_line: 4,
      last_line: 4,
      source: "/* {#t-" + "refine} */ test( \"both inputs\", () => "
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

  // @proves s-dinlgw@093cdff
  // @proves s-yedf9w@42dd9c1
  // @proves s-3hllks@3641715
  // @proves s-9s9ypf@638c318
  // @proves s-7p1sk3@cadd098
  // @proves s-tn5eaa@a9307f3
  // @proves s-m8rxw7@3fb13ab
  // @proves s-ww297v@6d51471
  // @proves s-lw15dh@bf1d503
  /* {#t-5b01wv} */ test( "returns one candidate with a continuation and an empty result when complete", () => {
    const aNext = fsRun( "--next" );
    expect( aNext.status ).toBe( 0 );
    expect( aNext.stderr ).toBe( "" );
    const aResult = JSON.parse( aNext.stdout );
    expect( aResult.available ).toBe( true );
    expect( aResult.candidate.implemented_statements.map(( aStmt ) => aStmt.id ))
      .toEqual([ "s-rf0001", "s-rf0002" ]);
    expect( aResult.candidate.uncovered_statements.map(( aStmt ) => aStmt.id ))
      .toEqual([ "s-rf0001", "s-rf0002" ]);
    expect( aResult.candidate.candidate_test_units ).toHaveLength( 1 );
    expect( aResult.candidate.source ).toContain( "handleInputs" );
    expect( aResult.candidate.scope ).toBe( "file-wide" );
    expect( aResult.checklist ).toEqual([
      "expected behavior for valid inputs",
      "expected failure or rejection",
      "malformed, unexpected, boundary, and missing inputs",
      "state changes, side effects, persistence, and repeated calls or idempotence",
      "error propagation and useful diagnostics",
      "unavailable, failing, or slow dependencies, including timeout and retry behavior when defined",
      "ordering, concurrency, and race behavior when callers can overlap or order matters",
      "cleanup, cancellation, and resource release when resources are acquired",
      "compatibility and round-trip behavior when formats or public interfaces require it",
      "authorization, isolation, and security boundaries when behavior crosses a trust boundary"
    ]);
    expect( aResult.instructions ).toContain( "@proves link alone does not establish behavioral coverage" );
    expect( aResult.instructions ).toContain(
      "Before adding test links, confirm that the region is cohesive"
    );
    expect( aResult.instructions ).toContain(
      "run diagnostics, and fetch fresh candidates"
    );
    expect( aResult.instructions ).toContain( "Multiple units may cover different branches of one cohesive behavior" );
    expect( aResult.instructions ).toContain( "split the @implements groups into cohesive regions" );
    expect( aResult.instructions ).toContain(
      "Never close a broad region with tests that cover only separate pieces"
    );
    expect( aResult.next_command ).toBe( "concord diagnostics && concord migrate test-refine --next" );

    fWrite( "src/a.js", [
      `// @implements s-rf0001@${fsHashForText( "Input one returns its expected result." )}`,
      `// @implements s-rf0002@${fsHashForText( "Input two returns its expected result." )}`,
      `// @tested-by ${aResult.candidate.candidate_test_units[ 0 ].target}`,
      "function handleInputs(){ return true; }",
      ""
    ].join( "\n" ));
    const aEmpty = fsRun( "--next" );
    expect( aEmpty.status ).toBe( 0 );
    expect( JSON.parse( aEmpty.stdout )).toMatchObject({
      available: false, remaining_count: 0, next_command: null
    });
  });

  // @proves s-tjult6@02ad82f
  // @proves s-t0cf5b@fd3919b
  // @proves s-yvj3ha@9df4181
  // @proves s-w8ivpb@ffb0e3a
  /* {#t-pf2jqt} */ test( "rejects malformed shard options and counts distinct shard candidates", () => {
    expect( fsRun( "--bad" ).status ).toBe( 2 );
    for( const sBadShard of [ "0/2", "2/1", "1/0", "x/2", "1/2/3" ]){
      expect( fsRun( "--count", "--shard", sBadShard ).status ).toBe( 2 );
    }
    expect( fsRun( "--count", "--next" ).status ).toBe( 2 );
    expect( fsRun( "--count" ).stdout.trim()).toBe( "1" );
    const vaCount = [ 1, 2, 3 ].map(( nIndex ) => Number(
      fsRun( "--count", "--shard", `${nIndex}/3` ).stdout.trim()
    ));
    expect( vaCount.reduce(( nSum, nValue ) => nSum + nValue, 0 )).toBe( 1 );
    const aNext = JSON.parse( fsRun( "--next" ).stdout );
    const sReviewHash = crypto.createHash( "sha256" )
      .update( aNext.candidate.review_id, "utf8" ).digest( "hex" );
    const nExpectedShard = Number( BigInt( "0x" + sReviewHash ) % 3n + 1n );
    expect( vaCount[ nExpectedShard - 1 ]).toBe( 1 );
    expect( vaCount.filter(( nCount ) => nCount > 0 )).toHaveLength( 1 );
    const nShard = nExpectedShard;
    const aShardNext = JSON.parse( fsRun(
      "--next", "--shard", `${nShard}/3`
    ).stdout );
    expect( aShardNext.available ).toBe( true );
    expect( aShardNext.remaining_count ).toBe( 0 );
    expect( aShardNext.next_command ).toBe(
      `concord diagnostics && concord migrate test-refine --next --shard ${nShard}/3`
    );

    fWrite( "concord.json", "{ malformed\n" );
    const aBadSettings = fsRun( "--count" );
    expect( aBadSettings.status ).toBe( 2 );
    expect( aBadSettings.stderr ).toMatch(
      /concord migrate test-refine: concord\.json is not one JSON object/
    );
  });

  // @proves s-3ofgzv@6ed3ab0
  /* {#t-5cf5tq} */ test( "uses the local master command in the source checkout", () => {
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
    expect( JSON.parse( sOut ).next_command ).toMatch( /^bin\/concord / );

    expect( fRunMain([ "--bad" ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", "x/2" ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", null ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", "0/2" ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", "2/1" ]).nExit ).toBe( 2 );
    expect( fRunMain([ "--count", "--shard", "1/1" ]).sOut.trim())
      .toBe( "1" );
    expect( JSON.parse( fRunMain([
      "--next", "--shard", "1/1"
    ]).sOut ).next_command ).toMatch( /^bin\/concord diagnostics &&/ );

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
      "// @tested-by #t-refine",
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
