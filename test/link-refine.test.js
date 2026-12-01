// @spec specs/link-refinement.md
"use strict";

const fs = require( "fs" );
const crypto = require( "crypto" );
const path = require( "path" );
const { spawn, spawnSync } = require( "child_process" );
const { faContextModel } = require( "../scripts/spec-map.js" );
const { faReviewContext, fvaCandidate, fzMain: fzLinkRefine } = require( "../scripts/link-refine.js" );
const { fsHashForText } = require( "../scripts/spec-map.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join( sDirRepo, "tmp", "link-refine-" + process.pid );
const sPathConcord = path.join( sDirRepo, "bin", "concord" );
const fsRun = ( ...vsArg ) => spawnSync(
  process.execPath, [ sPathConcord, "link-refine", ...vsArg ],
  { cwd: sDirFixture, encoding: "utf8" }
);
const fsRunDirect = ( ...vsArg ) => {
  let sStdout = "";
  let sStderr = "";
  const cStatus = fzLinkRefine( vsArg, sDirFixture,
    ( s ) => { sStdout += s;}, ( s ) => { sStderr += s;});
  return { status: cStatus, stdout: sStdout, stderr: sStderr };
};
const fsRunAsync = ( ...vsArg ) => new Promise(( fResolve, fReject ) => {
  const pChild = spawn(
    process.execPath, [ sPathConcord, "link-refine", ...vsArg ],
    { cwd: sDirFixture }
  );
  let sStdout = "";
  let sStderr = "";
  pChild.stdout.setEncoding( "utf8" ).on( "data", ( s ) => { sStdout += s; });
  pChild.stderr.setEncoding( "utf8" ).on( "data", ( s ) => { sStderr += s; });
  pChild.on( "error", fReject );
  pChild.on( "close", ( cExit ) => fResolve({ cExit, sStdout, sStderr }));
});
const fWrite = ( sRel, sText ) => {
  const sPath = path.join( sDirFixture, sRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

beforeEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.mkdirSync( sDirFixture, { recursive: true });
  fWrite( "concord.json", JSON.stringify({
    name: "link-refine fixture",
    suites: [{ name: "unit", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "src" ],
    ignored_directories: [],
    record_file: "tmp/record.json"
  }) + "\n" );
  const sStatement = "The marked behavior is preserved.";
  const sCheck = "**Do:** open the page. **Look for:** the marked behavior.";
  fWrite( "specs/a.md", [
    "# Refinement fixture", "", "## Behavior", "",
    "* {#s-rf0001} " + sStatement,
    "* {#s-rf0003} A different rule.",
    "* {#i-rf0002} " + sCheck,
    ""
  ].join( "\n" ));
  fWrite( "test/a.test.js", [
    "// @spec specs/a.md",
    "// @proves s-rf0001@" + fsHashForText( sStatement ),
    "/* {#t-" + "fixtur} */ test( \"the statement\", () => {} );", ""
  ].join( "\n" ));
  fWrite( "src/a.js", [
    "// @implements s-rf0001@" + fsHashForText( sStatement ),
    "// @tested-by test/a.test.js",
    "// @checks i-rf0002@" + fsHashForText( sCheck ),
    "const value = true;", ""
  ].join( "\n" ));
  fWrite( "src/b.js", [
    "// @implements s-rf0001@" + fsHashForText( sStatement ),
    "const otherValue = true;", ""
  ].join( "\n" ));
});

afterAll(() => fs.rmSync( sDirFixture, { recursive: true, force: true }));

describe( "link-refine", () => {
  // @proves s-xnjvmq@e7e6a12
// @proves s-d4b5k9@e6a8c7a
  // @proves s-x0ovxt@2274600
  // @proves s-zikeka@eadf8f9
  /* {#t-3tk5hi} */ test( "resolves a tested-by link to one test unit and checks its proof", () => {
    const aBefore = faContextModel( sDirFixture ).aModel;
    const aCall = aBefore.vaTestParsed[ 0 ].vaCall.find(( aEntry ) => (
      aEntry.sKind === "test"
    ));
    expect( aCall.sUnitId ).toMatch( /^t-[a-z0-9]{6}$/ );
    expect( aCall.nFirstLine ).toBe( 3 );
    expect( aCall.nLastLine ).toBe( 3 );

    const sTarget = `#${aCall.sUnitId}`;
    fWrite( "src/a.js", [
      "// @implements s-rf0001@" + fsHashForText(
        "The marked behavior is preserved."
      ),
      "// @tested-by " + sTarget,
      "const value = true;", ""
    ].join( "\n" ));
    const aLinked = faContextModel( sDirFixture ).aModel;
    const aRef = aLinked.aLines.vaTestedBy.find(( aEntry ) => (
      aEntry.sPath === "src/a.js"
    ));
    expect( aRef.sReason ).toBeNull();
    expect( aRef.sTestPath ).toBe( "test/a.test.js" );
    expect( aRef.sTestUnitId ).toBe( aCall.sUnitId );
    expect( aRef.bLegacyTestFile ).toBe( false );
    expect( aLinked.aLines.vaLegacyTestedBy ).toHaveLength( 0 );
    expect( aLinked.aLines.vaNoTestUnit.some(( aImpl ) => (
      aImpl.sPath === "src/a.js"
    ))).toBe( false );

    const aFirst = JSON.parse( fsRun( "--next" ).stdout );
    expect( aFirst.candidate.relationship ).toBe( "implements" );
    fsRun( "--mark", aFirst.candidate.review_id, "keep" );
    const aStableTest = JSON.parse( fsRun( "--next" ).stdout );
    expect( aStableTest.candidate.relationship ).toBe( "tested-by" );
    expect( aStableTest.candidate.test_file ).toBe( "test/a.test.js" );
    expect( aStableTest.candidate.test_units ).toHaveLength( 1 );

    fWrite( "test/a.test.js", [
      "// @spec specs/a.md",
      "// @proves s-rf0003@" + fsHashForText( "A different rule." ),
      "/* {#t-" + "fixtur} */ test( \"the statement\", () => {} );", ""
    ].join( "\n" ));
    const aMismatch = faContextModel( sDirFixture ).aModel;
    expect( aMismatch.aLines.vaCodeRefBad ).toEqual(expect.arrayContaining([
      expect.objectContaining({
        sPath: "src/a.js",
        sReason: "named test unit proves no statement implemented in this region"
      })
    ]));
    expect( fvaCandidate( aMismatch )).toEqual(expect.arrayContaining([
      expect.objectContaining({
        sKind: "tested-by",
        sPath: "src/a.js",
        sReason: "named test unit proves no statement implemented in this region"
      })
    ]));
  });

  // @proves s-huxyy0@1cd40d0
  /* {#t-2kn7zh} */ test( "does not keep an invalid tested-by candidate", () => {
    fWrite( "test/a.test.js", [
      "// @spec specs/a.md",
      "// @proves s-rf0003@" + fsHashForText( "A different rule." ),
      "/* {#t-fixtur} */ test( \"the statement\", () => {} );", ""
    ].join( "\n" ));
    const aModel = faContextModel( sDirFixture ).aModel;
    const aInvalid = fvaCandidate( aModel ).find(( aRef ) => (
      aRef.sPath === "src/a.js" && aRef.sKind === "tested-by"
    ));
    const aImplementation = fvaCandidate( aModel ).find(( aRef ) => (
      aRef.sPath === "src/a.js" && aRef.sKind === "implements"
    ));
    expect( aInvalid ).toBeDefined();
    expect( fsRun(
      "--mark", aImplementation.sReviewId, "keep"
    ).status ).toBe( 0 );
    expect( aInvalid.sReason ).not.toBeNull();

    const aMark = fsRun( "--mark", aInvalid.sReviewId, "keep" );
    expect( aMark.status ).toBe( 1 );
    expect( aMark.stderr ).toContain( "cannot keep an invalid tested-by" );
    expect( fs.existsSync( path.join(
      sDirFixture, ".concord", "link-refinements",
      aInvalid.sReviewId + ".json"
    ))).toBe( false );

    const aReview = JSON.parse( fsRun( "--next" ).stdout );
    expect( aReview.candidate.review_id ).toBe( aInvalid.sReviewId );
    expect( aReview.candidate.instructions )
      .toContain( "@tested-by directive is invalid. Correct its target" );
    expect( aReview.candidate.instructions )
      .toContain( "Do not mark it keep" );
  });

  // @proves s-huxyy0@1cd40d0
  /* {#t-c41xhe} */ test( "queues legacy tested-by links whose proofs do not cover the code", () => {
    const aModel = faContextModel( sDirFixture ).aModel;
    const aLegacy = aModel.aLines.vaCodeRef.find(( aRef ) => (
      aRef.sKind === "tested-by" && aRef.bLegacyTestFile
    ));
    aLegacy.bFileWide = false;
    aLegacy.sReason = "test proves no statement implemented in this region";
    const aCandidate = fvaCandidate( aModel ).find(( aRef ) => (
      aRef.sPath === "src/a.js" && aRef.sKind === "tested-by"
    ));
    expect( aCandidate ).toBeDefined();
    expect( aCandidate.sReason ).toBe(
      "test proves no statement implemented in this region"
    );
  });

  // @proves s-0ueftg@99306dc
  // @proves s-huxyy0@1cd40d0
  // @proves s-xubr7e@b84b95c
  // @proves s-x0ovxt@2274600
  // @proves s-ezrc0k@88a09f8
  // @proves s-ofjnmo@0fc5b3b
  // @proves s-ggr18u@4828ae1
  // @proves s-5ba7j5@a841210
  // @proves s-6s6cvb@82b0976
  /* {#t-9nj65t} */ test( "reports a file boundary and chains the required map check", () => {
    expect( fsRun( "--count" ).stdout ).toBe( "4\n" );
    const aNext = JSON.parse( fsRun( "--next" ).stdout );
    expect( aNext.available ).toBe( true );
    expect( aNext.remaining_count ).toBe( 3 );
    expect( aNext.file_remaining_count ).toBe( 2 );
    expect( aNext.file_complete ).toBe( false );
    expect( aNext.next_command ).toBe( "concord migrate link-refine --next" );
    expect( aNext.candidate.relationship ).toBe( "implements" );
    expect( aNext.candidate.code_file ).toBe( "src/a.js" );
    expect( aNext.candidate.source ).toContain( "const value = true;" );
    expect( aNext.candidate.linked_text ).toContain( "marked behavior" );
    expect( aNext.candidate.instructions ).toContain( "next_command" );
    expect( aNext.candidate.instructions ).toContain( "remove the directive" );
    expect( aNext.candidate.instructions ).toContain( "Do not guess a boundary" );
    const aFirstMark = JSON.parse( fsRun(
      "--mark", aNext.candidate.review_id, "keep"
    ).stdout );
    expect( aFirstMark.file_complete ).toBe( false );
    expect( aFirstMark.next_command ).toBe( "concord migrate link-refine --next" );

    const aSecond = JSON.parse( fsRun( "--next" ).stdout );
    expect( aSecond.candidate.relationship ).toBe( "tested-by" );
    expect( aSecond.candidate.test_file ).toBe( "test/a.test.js" );
    expect( aSecond.candidate.link_problem ).toBeNull();
    expect( aSecond.candidate.test_proves ).toEqual([
      expect.objectContaining({ sId: "s-rf0001" })
    ]);
    expect( aSecond.candidate.implemented_statements ).toEqual([
      expect.objectContaining({ sId: "s-rf0001" })
    ]);
    expect( aSecond.candidate.test_units ).toEqual([
      expect.objectContaining({
        target: expect.stringMatching(/^#t-[a-z0-9]{6}$/),
        first_line: 3,
        last_line: 3,
        proves: [ expect.objectContaining({ sId: "s-rf0001" }) ]
      })
    ]);

    fWrite( "src/unresolved.js", [
      "// @implements s-rf0001@" + fsHashForText(
        "The marked behavior is preserved."
      ),
      "// @tested-by #t-zzzzzz",
      "const unresolved = true;", ""
    ].join( "\n" ));
    const aUnresolvedModel = faContextModel( sDirFixture ).aModel;
    const aUnresolvedRef = fvaCandidate( aUnresolvedModel ).find(( aRef ) => (
      ( aRef.sPathCode || aRef.sPath ) === "src/unresolved.js"
        && aRef.sKind === "tested-by"
    ));
    expect( aUnresolvedRef ).toBeDefined();
    const aUnresolvedContext = faReviewContext(
      aUnresolvedModel, aUnresolvedRef, false
    );
    expect( aUnresolvedContext.test_file ).toBeNull();
    expect( aUnresolvedContext.implemented_statements ).toEqual([
      expect.objectContaining({ sId: "s-rf0001" })
    ]);
    fs.unlinkSync( path.join( sDirFixture, "src", "unresolved.js" ));

    fsRun( "--mark", aSecond.candidate.review_id, "keep" );

    const aLastInFile = JSON.parse( fsRun( "--next" ).stdout );
    expect( aLastInFile.candidate.relationship ).toBe( "checks" );
    expect( aLastInFile.file_remaining_count ).toBe( 0 );
    expect( aLastInFile.file_complete ).toBe( true );
    expect( aLastInFile.next_command ).toBe(
      "concord diagnostics && concord migrate link-refine --next"
    );
    expect( aLastInFile.candidate.instructions ).toContain(
      "last open link in this file"
    );
    const aLastMark = JSON.parse( fsRun(
      "--mark", aLastInFile.candidate.review_id, "keep"
    ).stdout );
    expect( aLastMark.file_complete ).toBe( true );
    expect( aLastMark.next_command ).toBe(
      "concord diagnostics && concord migrate link-refine --next"
    );
    expect( fs.existsSync( path.join(
      sDirFixture, ".concord", "link-refinements",
      aLastInFile.candidate.review_id + ".json"
    ))).toBe( true );

    const aOtherFile = JSON.parse( fsRun( "--next" ).stdout );
    expect( aOtherFile.candidate.code_file ).toBe( "src/b.js" );
    expect( aOtherFile.file_complete ).toBe( true );
    fsRun( "--mark", aOtherFile.candidate.review_id, "keep" );
    expect( JSON.parse( fsRun( "--next" ).stdout )).toMatchObject({
      available: false, remaining_count: 0, next_command: null
    });
    expect( JSON.parse( fsRun( "--next" ).stdout ).message ).toBe(
      "No unreviewed eligible code links remain."
    );
    expect( JSON.parse( fsRun(
      "--next", "--shard", "1/2"
    ).stdout ).message ).toBe(
      "No unreviewed eligible code links remain in shard 1/2."
    );

    fs.rmSync( path.join( sDirFixture, ".concord" ), {
      recursive: true, force: true
    });
    expect( fsRunDirect( "--count" ).stdout ).toBe( "4\n" );
    const aDirectImplementation = JSON.parse(
      fsRunDirect( "--next" ).stdout
    );
    expect( aDirectImplementation.candidate.relationship ).toBe( "implements" );
    expect( aDirectImplementation.candidate.linked_text )
      .toContain( "marked behavior" );
    const aDirectMarkImplementation = fsRunDirect(
      "--mark", aDirectImplementation.candidate.review_id, "keep"
    );
    expect( aDirectMarkImplementation.status ).toBe( 0 );
    expect( fsRunDirect(
      "--mark", aDirectImplementation.candidate.review_id, "keep"
    ).status ).toBe( 0 );
    const aDirectTest = JSON.parse( fsRunDirect( "--next" ).stdout );
    expect( aDirectTest.candidate.relationship ).toBe( "tested-by" );
    expect( aDirectTest.candidate.test_units ).toEqual([
      expect.objectContaining({
        target: "#t-fixtur",
        proves: [ expect.objectContaining({ sId: "s-rf0001" }) ]
      })
    ]);
    const aDirectMarkTest = fsRunDirect(
      "--mark", aDirectTest.candidate.review_id, "keep"
    );
    expect( aDirectMarkTest.status ).toBe( 0 );
    const aDirectCheck = JSON.parse( fsRunDirect( "--next" ).stdout );
    expect( aDirectCheck.candidate.relationship ).toBe( "checks" );
    expect( aDirectCheck.file_complete ).toBe( true );
    expect( aDirectCheck.next_command ).toContain( "diagnostics &&" );
    expect( fsRunDirect(
      "--mark", aDirectCheck.candidate.review_id, "keep"
    ).status ).toBe( 0 );
    const aDirectOtherFile = JSON.parse( fsRunDirect( "--next" ).stdout );
    expect( aDirectOtherFile.candidate.code_file ).toBe( "src/b.js" );
    expect( fsRunDirect(
      "--mark", aDirectOtherFile.candidate.review_id, "keep"
    ).status ).toBe( 0 );
    expect( JSON.parse( fsRunDirect( "--next" ).stdout )).toMatchObject({
      available: false, remaining_count: 0, next_command: null
    });

    fs.rmSync( path.join( sDirFixture, ".concord" ), {
      recursive: true, force: true
    });
    fWrite( "src/a.js", [
      "// @implements s-rf0001@" + fsHashForText(
        "The marked behavior is preserved."
      ),
      "// @tested-by #t-fixtur",
      "const value = true;", ""
    ].join( "\n" ));
    const aSpecificImplementation = JSON.parse(
      fsRunDirect( "--next" ).stdout
    );
    fsRunDirect( "--mark", aSpecificImplementation.candidate.review_id, "keep" );
    const aSpecificTest = JSON.parse( fsRunDirect( "--next" ).stdout );
    expect( aSpecificTest.candidate.relationship ).toBe( "tested-by" );
    expect( aSpecificTest.candidate.test_units ).toEqual([
      expect.objectContaining({ target: "#t-fixtur" })
    ]);
  });

  // @proves s-qz1b03@62ed634
  /* {#t-ib5c9j} */ test( "reports stale keep records in both available and empty queue results", () => {
    const sStaleId = "link-0000000000000000";
    const sPathRecords = path.join(
      sDirFixture, ".concord", "link-refinements"
    );
    fs.mkdirSync( sPathRecords, { recursive: true });
    fs.writeFileSync( path.join( sPathRecords, sStaleId + ".json" ),
      JSON.stringify({ sReviewId: sStaleId, sDecision: "keep" }) + "\n" );
    const aAvailable = JSON.parse( fsRun( "--next" ).stdout );
    expect( aAvailable.available ).toBe( true );
    expect( aAvailable.stale_review_ids ).toEqual([ sStaleId ]);
    expect( JSON.parse( fsRunDirect( "--next" ).stdout )).toMatchObject({
      available: true, stale_review_ids: [ sStaleId ]
    });
    fvaCandidate( faContextModel( sDirFixture ).aModel ).forEach(( aRef ) => {
      expect( fsRun( "--mark", aRef.sReviewId, "keep" ).status ).toBe( 0 );
    });
    const aEmpty = JSON.parse( fsRun( "--next" ).stdout );
    expect( aEmpty.available ).toBe( false );
    expect( aEmpty.stale_review_ids ).toEqual([ sStaleId ]);
    expect( JSON.parse( fsRunDirect( "--next" ).stdout )).toMatchObject({
      available: false, stale_review_ids: [ sStaleId ]
    });
  });

  // @proves s-xubr7e@b84b95c
  // @proves s-sqvdh9@886fac3
  /* {#t-lu6h6d} */ test( "uses Concord's local CLI in the Concord source checkout", () => {
    fWrite( "package.json", JSON.stringify({ name: "an-adopting-project" }));
    fWrite( "bin/concord", "#!/usr/bin/env node\n" );
    const aAdopting = JSON.parse( fsRunDirect( "--next" ).stdout );
    expect( aAdopting.next_command ).toBe( "concord migrate link-refine --next" );

    fWrite( "package.json", JSON.stringify({ name: "@debonet/concord" }));
    const aNext = JSON.parse( fsRun( "--next" ).stdout );
    expect( aNext.next_command ).toBe( "bin/concord migrate link-refine --next" );
    const aLast = fsRun( "--mark", aNext.candidate.review_id, "keep" );
    const aData = JSON.parse( aLast.stdout );
    expect( aData.next_command ).toBe( "bin/concord migrate link-refine --next" );
    expect( JSON.parse( fsRunDirect( "--next" ).stdout ).next_command )
      .toBe( "bin/concord migrate link-refine --next" );
  });

  // @proves s-vnyh3u@a87256c
  // @proves s-fm7gwn@7832222
  // @proves s-dsknnx@5e2e77c
  // @proves s-6bdb49@d9c69ef
  // @proves s-syibma@cf748af
  // @proves s-wvxc6z@b523800
  // @proves s-y2844l@aa8b776
  /* {#t-ygrkfw} */ test( "partitions candidates across disjoint, validated shards", () => {
    const nAll = Number( fsRun( "--count" ).stdout );
    const nOne = Number( fsRun( "--count", "--shard", "1/2" ).stdout );
    const nTwo = Number( fsRun( "--count", "--shard", "2/2" ).stdout );
    expect( nOne + nTwo ).toBe( nAll );
    const vaRefs = fvaCandidate( faContextModel( sDirFixture ).aModel );
    const fShardForReview = ( sReviewId ) => {
      const sHash = crypto.createHash( "sha256" )
        .update( sReviewId, "utf8" ).digest( "hex" );
      return `${BigInt( "0x" + sHash ) % 2n + 1n}/2`;
    };
    const vaShardsByPath = new Map();
    for( const aRef of vaRefs ){
      const sPathCode = aRef.sPathCode || aRef.sPath;
      const asShards = vaShardsByPath.get( sPathCode ) || new Set();
      asShards.add( fShardForReview( aRef.sReviewId ));
      vaShardsByPath.set( sPathCode, asShards );
    }
    expect( [ ...vaShardsByPath.values() ].some(( asShard ) => (
      asShard.size > 1
    ))).toBe( true );
    const asReview = new Set();
    const asProcessed = new Set();
    for( const sShard of [ "1/2", "2/2" ] ){
      while( Number( fsRun( "--count", "--shard", sShard ).stdout ) > 0 ){
        const aNext = JSON.parse( fsRun( "--next", "--shard", sShard ).stdout );
        expect( aNext.shard ).toBe( sShard );
        expect( aNext.remaining_count ).toBe(
          Number( fsRun( "--count", "--shard", sShard ).stdout ) - 1
        );
        expect( aNext.shard ).toBe( fShardForReview(
          aNext.candidate.review_id
        ));
        expect( asReview.has( aNext.candidate.review_id )).toBe( false );
        asReview.add( aNext.candidate.review_id );
        const sOther = sShard === "1/2" ? "2/2" : "1/2";
        const aWrongMark = fsRun(
          "--mark", aNext.candidate.review_id, "keep", "--shard", sOther
        );
        expect( aWrongMark.status ).toBe( 1 );
        const aMark = fsRun(
          "--mark", aNext.candidate.review_id, "keep", "--shard", sShard
        );
        expect( aMark.status ).toBe( 0 );
        const aMarkData = JSON.parse( aMark.stdout );
        const sPathCode = aNext.candidate.code_file;
        const nExpectedFileRemaining = vaRefs.filter(( aRef ) => (
          ( aRef.sPathCode || aRef.sPath ) === sPathCode
          && aRef.sReviewId !== aNext.candidate.review_id
          && !asProcessed.has( aRef.sReviewId )
        )).length;
        expect( aMarkData.file_remaining_count )
          .toBe( nExpectedFileRemaining );
        expect( aMarkData.file_complete )
          .toBe( nExpectedFileRemaining === 0 );
        asProcessed.add( aNext.candidate.review_id );
      }
    }
    expect( asReview.size ).toBe( nAll );
    expect( fsRun( "--count" ).stdout ).toBe( "0\n" );
    for( const sShard of [ "0/2", "3/2", "1/0", "x/2", "1/2/3" ] ){
      expect( fsRun( "--count", "--shard", sShard ).status ).toBe( 2 );
    }
    expect( fsRunDirect( "--count", "--shard", "1/2" ).status ).toBe( 0 );
    expect( fsRunDirect( "--count", "--shard", "0/2" ).status ).toBe( 2 );
    expect( fsRunDirect( "--count", "--shard", "x/2" ).status ).toBe( 2 );
    expect( fsRunDirect( "--count", "--shard", 2 ).status ).toBe( 2 );
    fs.rmSync( path.join( sDirFixture, ".concord" ), {
      recursive: true, force: true
    });
    const aDirectNext = JSON.parse(
      fsRunDirect( "--next", "--shard", "1/2" ).stdout
    );
    const sWrongShard = aDirectNext.shard === "1/2" ? "2/2" : "1/2";
    expect( fsRunDirect(
      "--mark", aDirectNext.candidate.review_id, "keep", "--shard", sWrongShard
    ).status ).toBe( 1 );
    for( const sShard of [ "1/2", "2/2" ] ){
      while( Number( fsRunDirect( "--count", "--shard", sShard ).stdout ) > 0 ){
        const aNext = JSON.parse(
          fsRunDirect( "--next", "--shard", sShard ).stdout
        );
        expect( fsRunDirect(
          "--mark", aNext.candidate.review_id, "keep", "--shard", sShard
        ).status ).toBe( 0 );
      }
      const aEmpty = JSON.parse(
        fsRunDirect( "--next", "--shard", sShard ).stdout
      );
      expect( aEmpty.available ).toBe( false );
      expect( aEmpty.message ).toContain( `shard ${sShard}` );
    }
  });

  // @proves s-b0zh9k@818eaad
  /* {#t-xquemh} */ test( "keeps review ids stable across unrelated line shifts", () => {
    const aBefore = fvaCandidate( faContextModel( sDirFixture ).aModel )
      .find(( aRef ) => ( aRef.sPathCode || aRef.sPath ) === "src/b.js"
        && aRef.sKind === "implements" );
    const aPath = path.join( sDirFixture, "src/b.js" );
    const sText = fs.readFileSync( aPath, "utf8" );
    const sCheck = "**Do:** open the page. **Look for:** the marked behavior.";
    const sHashCheck = fsHashForText( sCheck );
    fWrite( "src/b.js", `// @checks i-rf0002@${sHashCheck}\n` + sText );
    const aAfter = fvaCandidate( faContextModel( sDirFixture ).aModel )
      .find(( aRef ) => ( aRef.sPathCode || aRef.sPath ) === "src/b.js"
        && aRef.sKind === "implements" );
    expect( aAfter.nLine ).toBe( aBefore.nLine + 1 );
    expect( aAfter.sReviewId ).toBe( aBefore.sReviewId );
    expect( aAfter.sLegacyReviewId ).not.toBe( aBefore.sLegacyReviewId );
  });

  // @proves s-qz1b03@62ed634
  // @proves s-5ti78o@db3f68c
  /* {#t-i6gi9h} */ test( "reads the legacy ledger and writes concurrent keeps independently", async () => {
    const aModel = faContextModel( sDirFixture ).aModel;
    const vaCandidate = fvaCandidate( aModel );
    const sPathLegacy = path.join(
      sDirFixture, ".concord", "link-refinements.json"
    );
    fs.mkdirSync( path.dirname( sPathLegacy ), { recursive: true });
    fs.writeFileSync( sPathLegacy, JSON.stringify({
      vaReviewed: [{
        sReviewId: vaCandidate[ 0 ].sLegacyReviewId, sDecision: "keep"
      }]
    }) + "\n" );
    expect( fsRunDirect( "--count" ).status ).toBe( 0 );
    expect( Number( fsRun( "--count" ).stdout )).toBe( vaCandidate.length - 1 );
    const vaMark = await Promise.all( vaCandidate.slice( 1 ).map(( aRef ) => (
      fsRunAsync( "--mark", aRef.sReviewId, "keep" )
    )));
    expect( vaMark.map(( aRun ) => aRun.cExit )).toEqual(
      vaCandidate.slice( 1 ).map(() => 0)
    );
    expect( fsRun( "--count" ).stdout ).toBe( "0\n" );
  });

  // @proves s-7q4zt1@592d734
  /* {#t-ka0k58} */ test( "rejects invalid invocations and unknown review ids", () => {
    expect( fsRun( "--mark", "link-0000000000000000", "keep" ).status )
      .toBe( 1 );
    expect( fsRun( "--mark", "bad", "keep" ).status ).toBe( 2 );
    expect( fsRun( "--next", "--shard", "1/2", "--shard", "2/2" ).status )
      .toBe( 2 );
    expect( fsRunDirect( "--mark", "link-0000000000000000", "keep" ).status )
      .toBe( 1 );
    expect( fsRunDirect( "--mark", "bad", "keep" ).status ).toBe( 2 );
    expect( fsRunDirect( "--next", "--shard", "1/2", "--shard", "2/2" ).status )
      .toBe( 2 );
  });

  // @proves s-qz1b03@62ed634
  /* {#t-zz862h} */ test( "rejects malformed legacy and per-review refinement ledgers", () => {
    const sPathLegacy = path.join(
      sDirFixture, ".concord", "link-refinements.json"
    );
    const sPathRecords = path.join(
      sDirFixture, ".concord", "link-refinements"
    );
    fs.mkdirSync( path.dirname( sPathLegacy ), { recursive: true });
    fs.writeFileSync( sPathLegacy, "{ broken" );
    expect( fsRunDirect( "--count" ).status ).toBe( 1 );
    fs.writeFileSync( sPathLegacy, JSON.stringify({ vaReviewed: [{}] }));
    expect( fsRunDirect( "--count" ).status ).toBe( 1 );
    fs.rmSync( sPathLegacy );

    fs.writeFileSync( sPathRecords, "not a directory" );
    expect( fsRunDirect( "--count" ).status ).toBe( 1 );
    fs.rmSync( sPathRecords );
    fs.mkdirSync( sPathRecords, { recursive: true });
    fs.writeFileSync( path.join( sPathRecords, "readme.txt" ), "ignored\n" );
    expect( fsRunDirect( "--count" ).status ).toBe( 0 );
    const sPathBadJson = path.join( sPathRecords, "link-0000000000000000.json" );
    fs.writeFileSync( sPathBadJson, "{ broken" );
    expect( fsRunDirect( "--count" ).status ).toBe( 1 );
    fs.writeFileSync( sPathBadJson, JSON.stringify({
      sReviewId: "link-1111111111111111", sDecision: "keep"
    }));
    expect( fsRunDirect( "--count" ).status ).toBe( 1 );
  });

  // @proves s-5ti78o@db3f68c
  /* {#t-mgizs0} */ test( "handles a same-decision record created between read and mark", () => {
    const aCandidate = fvaCandidate( faContextModel( sDirFixture ).aModel )[ 0 ];
    const sPathRecords = path.join(
      sDirFixture, ".concord", "link-refinements"
    );
    const sPathRecord = path.join(
      sPathRecords, aCandidate.sReviewId + ".json"
    );
    const sCanonical = JSON.stringify({
      sReviewId: aCandidate.sReviewId, sDecision: "keep"
    }, null, 2 ) + "\n";
    fs.mkdirSync( sPathRecords, { recursive: true });
    fs.writeFileSync( sPathRecord, sCanonical );
    const fxRead = fs.readdirSync;
    const xRead = jest.spyOn( fs, "readdirSync" ).mockImplementation((
      sPath, ...vxArg
    ) => path.resolve( String( sPath )) === sPathRecords
      ? [] : fxRead( sPath, ...vxArg ));
    let sOut = "";
    let sErr = "";
    const z = fzLinkRefine([ "--mark", aCandidate.sReviewId, "keep" ],
      sDirFixture, ( s ) => { sOut += s;}, ( s ) => { sErr += s;});
    xRead.mockRestore();
    expect( z ).toBe( 0 );
    expect( sErr ).toBe( "" );
    expect( JSON.parse( sOut ).marked ).toBe( aCandidate.sReviewId );
    fs.unlinkSync( sPathRecord );
    const fxExists = fs.existsSync;
    const fxFileRead = fs.readFileSync;
    const xExists = jest.spyOn( fs, "existsSync" ).mockImplementation(( sPath ) => (
      path.resolve( String( sPath )) === sPathRecord || fxExists( sPath )
    ));
    const xFileRead = jest.spyOn( fs, "readFileSync" ).mockImplementation((
      sPath, ...vxArg
    ) => path.resolve( String( sPath )) === sPathRecord
      ? "conflicting record\n" : fxFileRead( sPath, ...vxArg ));
    let sConflictOut = "";
    let sConflictErr = "";
    const zConflict = fzLinkRefine(
      [ "--mark", aCandidate.sReviewId, "keep" ], sDirFixture,
      ( s ) => { sConflictOut += s;}, ( s ) => { sConflictErr += s;}
    );
    expect( zConflict ).toBe( 1 );
    expect( sConflictOut ).toBe( "" );
    expect( sConflictErr ).toContain( "conflicts" );
    xExists.mockRestore();
    xFileRead.mockRestore();
    xRead.mockRestore();
  });

  // @proves s-5ti78o@db3f68c
  /* {#t-xmv1va} */ test( "accepts EEXIST and ENOTEMPTY races when the concurrent keep record matches", () => {
    const aCandidate = fvaCandidate( faContextModel( sDirFixture ).aModel )[ 0 ];
    const sPathRecords = path.join(
      sDirFixture, ".concord", "link-refinements"
    );
    const sPathRecord = path.join(
      sPathRecords, aCandidate.sReviewId + ".json"
    );
    const sCanonical = JSON.stringify({
      sReviewId: aCandidate.sReviewId, sDecision: "keep"
    }, null, 2 ) + "\n";
    const fxRename = fs.renameSync;
    const xRename = jest.spyOn( fs, "renameSync" ).mockImplementation((
      sFrom, sTo
    ) => {
      if( path.resolve( String( sTo )) === sPathRecord ){
        fs.writeFileSync( sPathRecord, sCanonical );
        const xError = new Error( "record already created" );
        xError.code = "EEXIST";
        throw xError;
      }
      return fxRename( sFrom, sTo );
    });
    let sOut = "";
    let sErr = "";
    const z = fzLinkRefine([ "--mark", aCandidate.sReviewId, "keep" ],
      sDirFixture, ( s ) => { sOut += s;}, ( s ) => { sErr += s;});
    xRename.mockRestore();
    expect( z ).toBe( 0 );
    expect( sErr ).toBe( "" );
    expect( fs.existsSync( sPathRecord )).toBe( true );
    expect( fs.readdirSync( sPathRecords ).some(( sName ) => sName.endsWith( ".tmp" )))
      .toBe( false );

    const aSecondCandidate = fvaCandidate(
      faContextModel( sDirFixture ).aModel
    )[ 1 ];
    const sSecondRecord = path.join(
      sPathRecords, aSecondCandidate.sReviewId + ".json"
    );
    const xRenameEnotempty = jest.spyOn( fs, "renameSync" ).mockImplementation((
      sFrom, sTo
    ) => {
      if( path.resolve( String( sTo )) === sSecondRecord ){
        fs.writeFileSync( sSecondRecord, JSON.stringify({
          sReviewId: aSecondCandidate.sReviewId, sDecision: "keep"
        }, null, 2 ) + "\n" );
        const xError = new Error( "record directory already created" );
        xError.code = "ENOTEMPTY";
        throw xError;
      }
      return fxRename( sFrom, sTo );
    });
    const zEnotempty = fzLinkRefine(
      [ "--mark", aSecondCandidate.sReviewId, "keep" ], sDirFixture,
      () => {}, ( s ) => { throw new Error( s );}
    );
    xRenameEnotempty.mockRestore();
    expect( zEnotempty ).toBe( 0 );
  });

  // @proves s-5ti78o@db3f68c
  /* {#t-nzztwy} */ test( "rejects an EEXIST race when the concurrent record conflicts", () => {
    const aCandidate = fvaCandidate( faContextModel( sDirFixture ).aModel )[ 0 ];
    const sPathRecord = path.join(
      sDirFixture, ".concord", "link-refinements",
      aCandidate.sReviewId + ".json"
    );
    const fxRename = fs.renameSync;
    const xRename = jest.spyOn( fs, "renameSync" ).mockImplementation((
      sFrom, sTo
    ) => {
      if( path.resolve( String( sTo )) === sPathRecord ){
        fs.writeFileSync( sPathRecord, "conflicting record\n" );
        const xError = new Error( "record already created" );
        xError.code = "EEXIST";
        throw xError;
      }
      return fxRename( sFrom, sTo );
    });
    let sOut = "";
    let sErr = "";
    const z = fzLinkRefine([ "--mark", aCandidate.sReviewId, "keep" ],
      sDirFixture, ( s ) => { sOut += s;}, ( s ) => { sErr += s;});
    xRename.mockRestore();
    expect( z ).toBe( 1 );
    expect( sOut ).toBe( "" );
    expect( sErr ).toContain( "record already created" );
  });

  // @proves s-w8ivpb@ffb0e3a
  /* {#t-cutbt9} */ test( "reports invalid project settings with the shared exit status", () => {
    fWrite( "concord.json", "{ broken" );
    const aRun = fsRun( "--count" );
    expect( aRun.status ).toBe( 2 );
    expect( aRun.stderr ).toContain( "concord.json" );
    expect( fsRunDirect( "--count" ).status ).toBe( 2 );
  });

  // @proves s-5ep1ix@351e0bf
  /* {#t-p5yma8} */ test( "does not queue a link that is already in a source body group", () => {
    const sStatement = "The marked behavior is preserved.";
    fWrite( "src/c.js", [
      "const before = true;", "",
      "// @implements s-rf0001@" + fsHashForText( sStatement ),
      "const after = true;", ""
    ].join( "\n" ));
    const aModel = faContextModel( sDirFixture ).aModel;
    const vaCodeRef = aModel.aLines.vaCodeRef.filter(( aRef ) => (
      ( aRef.sPathCode || aRef.sPath ) === "src/c.js"
    ));
    expect( vaCodeRef ).toHaveLength( 1 );
    expect( vaCodeRef[ 0 ].bFileWide ).toBe( false );
    expect( fvaCandidate( aModel ).some(( aRef ) => (
      ( aRef.sPathCode || aRef.sPath ) === "src/c.js"
    ))).toBe( false );
    const vaTie = fvaCandidate({ aLines: { vaCodeRef: [
      { sKind: "implements", bFileWide: true, sReason: null,
        sPath: "src/tie.js", nLine: 1, sTarget: "s-rf0001" },
      { sKind: "checks", bFileWide: true, sReason: null,
        sPath: "src/tie.js", nLine: 1, sTarget: "i-rf0002" }
    ] }});
    expect( vaTie.map(( aRef ) => aRef.sKind )).toEqual([
      "checks", "implements"
    ]);
  });
});
