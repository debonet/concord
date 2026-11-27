// @spec specs/test-refinement.md
// @follows g-9oairi@b6fe8c6
// @follows g-apg0af@7eb220b
// @follows g-guwa0x@d7ef929
// @follows g-ardoie@c694a2f
// @follows g-w33h0o@58a7e80
// @follows g-jg8wve@23ec2a9
// @follows g-gzwup4@310d14e
// @follows g-2o6dic@3c837a4
// @follows g-mxnv5l@ec78eb1
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { faContextModel, fsHashForText } = require( "../scripts/spec-map.js" );
const { fvaCandidate } = require( "../scripts/test-refine.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join( sDirRepo, "tmp", "test-refine-" + process.pid );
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
    "test( \"both inputs\", () => { expect( 1 ).toBe( 1 ); expect( 2 ).toBe( 2 ); } );",
    ""
  ].join( "\n" ));
  fWrite( "src/a.js", [
    `// @implements s-rf0001@${fsHashForText( sOne )}`,
    `// @implements s-rf0002@${fsHashForText( sTwo )}`,
    "function handleInputs(){ return true; }",
    ""
  ].join( "\n" ));
});

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

describe( "test-refine", () => {
  // @proves s-ll0bzw@90c89b9
  // @proves s-dsl00i@0cee52c
  // @proves s-t0cf5b@fd3919b
  test( "counts one source region even when multiple implemented statements lack test links", () => {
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
    expect( vaCandidate[ 0 ].candidate_test_units[ 0 ].proves[ 0 ].id )
      .toBe( "s-rf0001" );
  });

  // @proves s-dinlgw@7d6494c
  // @proves s-yedf9w@42dd9c1
  // @proves s-3hllks@3641715
  // @proves s-4ebxr3@95b08ed
  // @proves s-9s9ypf@638c318
  // @proves s-7p1sk3@cadd098
  // @proves s-m8rxw7@5c5a36a
  // @proves s-ww297v@6d51471
  // @proves s-lw15dh@bf1d503
  // @proves s-tn5eaa@0adda60
  test( "returns one candidate with a continuation and an empty result when complete", () => {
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
    expect( aResult.instructions ).toContain( "first split the @implements groups into cohesive regions" );
    expect( aResult.next_command ).toBe( "concord spec-map && concord test-refine --next" );

    fWrite( "src/a.js", [
      `// @implements s-rf0001@${fsHashForText( "Input one returns its expected result." )}`,
      `// @implements s-rf0002@${fsHashForText( "Input two returns its expected result." )}`,
      `// @tested-by test/a.test.js#${aResult.candidate.candidate_test_units[ 0 ].target.split( "#" )[ 1 ]}`,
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
  // @proves s-yvj3ha@a62a39a
  test( "rejects malformed shard options and counts distinct shard candidates", () => {
    expect( fsRun( "--count", "--shard", "0/2" ).status ).toBe( 2 );
    expect( fsRun( "--count" ).stdout.trim()).toBe( "1" );
    const vaCount = [ 1, 2, 3 ].map(( nIndex ) => Number(
      fsRun( "--count", "--shard", `${nIndex}/3` ).stdout.trim()
    ));
    expect( vaCount.reduce(( nSum, nValue ) => nSum + nValue, 0 )).toBe( 1 );
  });

  // @proves s-3ofgzv@6ed3ab0
  test( "uses the local master command in the source checkout", () => {
    const { fzMain } = require( "../scripts/test-refine.js" );
    let sOut = "";
    const nExit = fzMain( [ "--next" ], sDirRepo,
      ( s ) => { sOut += s; }, () => {} );
    expect( nExit ).toBe( 0 );
    expect( JSON.parse( sOut ).next_command ).toMatch( /^bin\/concord / );
  });
});
