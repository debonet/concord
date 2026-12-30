// @follows g-9oairi@c2a5938
// @follows g-apg0af@7eb220b
// @follows g-guwa0x@4b779e3
// @follows g-ardoie@9d61865
// @follows g-w33h0o@58a7e80
// @follows g-jg8wve@23ec2a9
// @follows g-ln4w80@c6b04f6
// @follows g-2o6dic@3c837a4
// @follows g-mxnv5l@ec78eb1
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const { fsHashForText } = require( "../modules/artifact-model/scripts/artifact-text-identity.js" );
const { fsWithoutConcordTiming } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "test-refine-integration-" + process.pid
);
const sDirAdopting = path.join(
  sDirRepo, "tmp", "test-refine-integration-adopting-" + process.pid
);
const sPathConcord = path.join( sDirRepo, "bin", "concord" );
const fsRun = ( ...vsArg ) => {
  const aResult = spawnSync( process.execPath,
    [ sPathConcord, "test-refine", ...vsArg ],
    { cwd: sDirFixture, encoding: "utf8" }
  );
  return { ...aResult, stderr: fsWithoutConcordTiming( aResult.stderr || "" ) };
};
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

// @proves s-dinlgw
// @proves s-lw15dh
/* {#it-87ox3z} */ test( "reports completion at source-region file boundaries", () => {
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
  const { fzMain } = require( "../modules/test-refinement/scripts/test-refine.js" );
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
    "// @tested-by #ut-refine",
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

// @proves s-dinlgw
// @proves s-yedf9w
// @proves s-3hllks
// @proves s-9s9ypf
// @proves s-7p1sk3
// @proves s-tn5eaa
// @proves s-3flano
// @proves s-m8rxw7
// @proves s-ww297v
// @proves s-lw15dh
/* {#it-5b01wv} */ test( "returns one candidate with a continuation and an empty result when complete", () => {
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
  expect( aResult.instructions ).toContain(
    "Use #ut- only when a test verifies exactly one implementation region"
  );
  expect( aResult.instructions ).toContain(
    "use #it- when it intentionally spans regions or modules"
  );
  expect( aResult.instructions ).toContain(
    "Integration tests and unclassified legacy test units may be inspected"
  );
  expect( aResult.instructions ).toContain(
    "but neither can close a missing-unit-test candidate"
  );
  expect( aResult.instructions ).toContain(
    "add the matching {#ut-?} or {#it-?} placeholder, run concord remap"
  );
  expect( aResult.instructions ).toContain( "never guess a legacy test's kind" );
  expect( aResult.next_command ).toBe( "concord diagnostics && concord migrate test-refine --next" );

  const sRole = fs.readFileSync(
    path.join( sDirRepo, "roles", "test-refiner.md" ), "utf8"
  );
  expect( sRole ).toContain(
    "Run only targeted tests for each candidate edit and report the exact commands and results with the shard count."
  );
  expect( sRole ).toContain(
    "After every assigned shard reports complete, the coordinator integrates the changes, recomputes the affected set, and runs regular `concord validate`."
  );
  expect( sRole ).toContain(
    "Do not run or request the full project test suite or `concord validate --full`."
  );

  fWrite( "test/a.test.js", [
    "// @spec specs/a.md",
    `// @proves s-rf0001@${fsHashForText( "Input one returns its expected result." )}`,
    `// @proves s-rf0002@${fsHashForText( "Input two returns its expected result." )}`,
    "/* {#ut-refine} */ test( \"both inputs\", () => { expect( 1 ).toBe( 1 ); expect( 2 ).toBe( 2 ); } );",
    "/* {#it-integ1} */ test( \"integrates both inputs\", () => { expect( 1 ).toBe( 1 ); expect( 2 ).toBe( 2 ); } );",
    "/* {#t-legacy} */ test( \"legacy evidence\", () => { expect( 1 ).toBe( 1 ); } );",
    ""
  ].join( "\n" ));
  const aEvidence = JSON.parse( fsRun( "--next" ).stdout );
  expect( aEvidence.candidate.candidate_test_units.map(( aUnit ) => [
    aUnit.target, aUnit.test_kind
  ])).toEqual([
    [ "#ut-refine", "unit" ],
    [ "#it-integ1", "integration" ],
    [ "#t-legacy", "unclassified" ]
  ]);

  const fsImplementation = ( sTarget ) => [
    `// @implements s-rf0001@${fsHashForText( "Input one returns its expected result." )}`,
    `// @implements s-rf0002@${fsHashForText( "Input two returns its expected result." )}`,
    `// @tested-by ${sTarget}`,
    "function handleInputs(){ return true; }",
    ""
  ].join( "\n" );
  fWrite( "src/a.js", fsImplementation( "#it-integ1" ));
  const aIntegrationOnly = JSON.parse( fsRun( "--next" ).stdout );
  expect( aIntegrationOnly.available ).toBe( true );

  fWrite( "src/a.js", fsImplementation( "#t-legacy" ));
  const aLegacyOnly = JSON.parse( fsRun( "--next" ).stdout );
  expect( aLegacyOnly.available ).toBe( true );

  fWrite( "src/a.js", fsImplementation( "#ut-refine" ));
  const aEmpty = fsRun( "--next" );
  expect( aEmpty.status ).toBe( 0 );
  expect( JSON.parse( aEmpty.stdout )).toMatchObject({
    available: false, remaining_count: 0, next_command: null
  });
});

// @proves s-tjult6
// @proves s-t0cf5b
// @proves s-yvj3ha
/* {#it-pf2jqt} */ test( "rejects malformed shard options and counts distinct shard candidates", () => {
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
  expect( aBadSettings.stderr.split( "\n" ).filter( Boolean )).toHaveLength( 1 );
});
