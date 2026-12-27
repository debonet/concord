"use strict";

const fs = require( "fs" );
const crypto = require( "crypto" );
const path = require( "path" );
const { spawn, spawnSync } = require( "child_process" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const {
  faReviewContext, fvaCandidate, faMarkCandidate, faNextResult, faMarkResult,
  fzMain: fzLinkRefine
} = require( "../scripts/link-refine.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = path.join( sDirRepo, "tmp", "link-refine-unit-" + process.pid );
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
    "/* {#ut-" + "fixtur} */ test( \"the statement\", () => {} );", ""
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
  // @proves s-euvmsh
  /* {#ut-ihdm7r} */ test( "invalid tested-by context retains the problem, source region, and implementations when unresolved", () => {
    const aModel = {
      vaCode: [{ sPath: "src/a.js", sText: "line one\nline two\nline three\n" }],
      vaTestParsed: [],
      avaMarkerForId: new Map([[ "s-owned", [{ sText: "The owned behavior." }]]]),
      aLines: { vaImplements: [{
        sPath: "src/a.js", sId: "s-owned",
        nSourceStartLine: 1, nSourceEndLine: 4
      }] }
    };
    const aContext = faReviewContext( aModel, {
      sReviewId: "link-1234567890abcdef",
      sKind: "tested-by", sTarget: "#ut-missing", sReason: "target does not resolve",
      sPath: "src/a.js", nLine: 2,
      nSourceStartLine: 2, nSourceEndLine: 3,
      sTestUnitId: null, bLegacyTestFile: false
    }, false );

    expect( aContext ).toMatchObject({
      link_problem: "target does not resolve",
      code_file: "src/a.js",
      source: "line one\nline two\nline three\n",
      test_file: null,
      test_units: [],
      implemented_statements: [{
        sId: "s-owned", sText: "The owned behavior."
      }]
    });
  });

  // @proves s-zouz7z
  /* {#ut-yqo0bi} */ test( "resolved tested-by context supplies the referenced test unit", () => {
    const aCall = {
      sKind: "test", sUnitId: "ut-unit01", nFirstLine: 4, nLastLine: 8,
      sName: "covers behavior", vaStmt: [{ sId: "s-owned" }]
    };
    const aModel = {
      vaCode: [{ sPath: "src/a.js", sText: "implementation" }],
      vaTestParsed: [{
        sPath: "test/a.test.js", sText: "test source", vaCall: [ aCall ],
        vaLink: [{ sReason: null, sId: "s-owned" }]
      }],
      avaMarkerForId: new Map([[ "s-owned", [{ sText: "The owned behavior." }]]]),
      aLines: { vaImplements: [{
        sPath: "src/a.js", sId: "s-owned",
        nSourceStartLine: 1, nSourceEndLine: 3
      }] }
    };
    const aContext = faReviewContext( aModel, {
      sReviewId: "link-1234567890abcdef",
      sKind: "tested-by", sTarget: "#ut-unit01", sReason: "unit does not prove implementation",
      sPath: "src/a.js", nLine: 2,
      nSourceStartLine: 1, nSourceEndLine: 3,
      sTestUnitId: "ut-unit01", bLegacyTestFile: false
    }, false );

    expect( aContext ).toMatchObject({
      link_problem: "unit does not prove implementation",
      test_file: "test/a.test.js",
      test_source: "test source",
      test_units: [{
        target: "#ut-unit01", first_line: 4, last_line: 8,
        proves: [{ sId: "s-owned", sText: "The owned behavior." }]
      }]
    });
  });

  // @proves s-dsknnx
  // @proves s-zikeka
  /* {#ut-czms6l} */ test( "candidate ordering is path, line, then relationship", () => {
    const vaCandidate = fvaCandidate({ aLines: { vaCodeRef: [
      { sKind: "tested-by", sPath: "z.js", sTarget: "#ut-a", nLine: 1,
        bFileWide: false, sReason: "invalid" },
      { sKind: "tested-by", sPath: "a.js", sTarget: "#ut-b", nLine: 5,
        bFileWide: false, sReason: "invalid" },
      { sKind: "implements", sPath: "a.js", sTarget: "s-a", nLine: 4,
        bFileWide: true, sReason: null },
      { sKind: "checks", sPath: "a.js", sTarget: "i-a", nLine: 4,
        bFileWide: true, sReason: null }
    ] }});

    expect( vaCandidate.map(( aRef ) => [
      aRef.sPath, aRef.nLine, aRef.sKind
    ])).toEqual([
      [ "a.js", 4, "checks" ],
      [ "a.js", 4, "implements" ],
      [ "a.js", 5, "tested-by" ],
      [ "z.js", 1, "tested-by" ]
    ]);
    expect( vaCandidate.filter(( aRef ) => aRef.sKind === "tested-by" )
      .map(( aRef ) => [ aRef.sPath, aRef.nLine, aRef.bFileWide ])).toEqual([
      [ "a.js", 5, false ],
      [ "z.js", 1, false ]
    ]);
  });

  // @proves s-od1qw1
  // @proves s-syibma
  /* {#ut-6yxfjh} */ test( "a next result selects one candidate and counts the rest", () => {
    const aCandidate = {
      sReviewId: "link-1234567890abcdef", sKind: "implements",
      sPath: "src/a.js", sTarget: "s-owned", sId: "s-owned", sReason: null,
      nSourceStartLine: 1, nSourceEndLine: 3
    };
    const aLaterCandidate = { ...aCandidate, sReviewId: "link-fedcba0987654321" };
    const aModel = {
      vaCode: [{ sPath: "src/a.js", sText: "implementation" }],
      vaTestParsed: [],
      avaMarkerForId: new Map([[ "s-owned", [{ sText: "The owned behavior." }]]]),
      aLines: { vaImplements: [{
        sPath: "src/a.js", sId: "s-owned",
        nSourceStartLine: 1, nSourceEndLine: 3
      }] }
    };
    const aOtherShardCandidate = {
      ...aCandidate, sReviewId: "link-1111111111111111"
    };
    const aResult = faNextResult(
      [ aCandidate, aLaterCandidate ],
      [ aCandidate, aLaterCandidate, aOtherShardCandidate ],
      { sValue: "1/2" }, "concord", [], aModel
    );

    expect( aResult ).toMatchObject({
      available: true, shard: "1/2", remaining_count: 1,
      candidate: { review_id: "link-1234567890abcdef" }
    });
  });

  // @proves s-5ba7j5
  /* {#ut-9me5lv} */ test( "a successful keep result reports the remaining shard count", () => {
    expect( faMarkResult(
      "link-1234567890abcdef", 4, 2, "concord", { sValue: "1/2" }
    ).remaining_count ).toBe( 4 );
  });

  // @proves s-6o49wi
  /* {#ut-jf0e6g} */ test( "a successful keep result reports whether its file has open candidates", () => {
    expect( faMarkResult(
      "link-1234567890abcdef", 4, 1, "concord", null
    )).toMatchObject({ file_remaining_count: 1, file_complete: false });
    expect( faMarkResult(
      "link-1234567890abcdef", 4, 0, "concord", null
    )).toMatchObject({ file_remaining_count: 0, file_complete: true });
  });

  // @proves s-vh7zar
  /* {#ut-jy1pd7} */ test( "a successful keep result uses the next result's file-boundary command", () => {
    expect( faMarkResult(
      "link-1234567890abcdef", 4, 0, "bin/concord", { sValue: "2/3" }
    ).next_command ).toBe(
      "bin/concord diagnostics && bin/concord migrate link-refine --next --shard 2/3"
    );
  });

  // @proves s-ggr18u
  /* {#ut-4d1z2t} */ test( "mark persists a current keep and rejects an unknown id without changing records", () => {
    const aModel = faContextModel( sDirFixture ).aModel;
    const aCandidate = fvaCandidate( aModel ).find(( aEntry ) => (
      aEntry.sKind === "implements" && aEntry.bFileWide
        && aEntry.sReason === null
    ));
    expect( aCandidate ).toBeDefined();

    const sDirRecords = path.join( sDirFixture, ".concord", "link-refinements" );
    const aLedger = { sDirRecords };
    const asReviewed = new Set();
    const aMarked = faMarkCandidate(
      fvaCandidate( aModel ), aCandidate.sReviewId, aLedger, asReviewed
    );
    expect( aMarked ).toMatchObject({
      aCandidate: expect.objectContaining({ sReviewId: aCandidate.sReviewId }),
      sProblem: null
    });
    const sRecordPath = path.join( sDirRecords, aCandidate.sReviewId + ".json" );
    const sRecordBefore = fs.readFileSync( sRecordPath, "utf8" );
    expect( JSON.parse( sRecordBefore )).toEqual({
      sReviewId: aCandidate.sReviewId, sDecision: "keep"
    });

    const vsRecordsBefore = fs.readdirSync( sDirRecords ).sort();
    const aUnknown = faMarkCandidate(
      fvaCandidate( aModel ), "link-0000000000000000", aLedger, asReviewed
    );
    expect( aUnknown.aCandidate ).toBe( null );
    expect( aUnknown.sProblem ).toContain( "no current candidate" );
    expect( fs.readdirSync( sDirRecords ).sort()).toEqual( vsRecordsBefore );
    expect( fs.readFileSync( sRecordPath, "utf8" )).toBe( sRecordBefore );
  });

  // @proves s-ggr18u
  /* {#ut-9c7m2p} */ test( "CLI mark reports an unknown candidate and leaves review state unchanged", () => {
    const sDirRecords = path.join( sDirFixture, ".concord", "link-refinements" );
    const aBefore = fs.existsSync( sDirRecords )
      ? fs.readdirSync( sDirRecords ).sort() : null;
    const aRun = fsRunDirect(
      "--mark", "link-0000000000000000", "keep"
    );
    expect( aRun.status ).toBe( 1 );
    expect( aRun.stdout ).toBe( "" );
    expect( aRun.stderr ).toMatch(
      /concord migrate link-refine: no current candidate link-0000000000000000\n/
    );
    expect( fs.existsSync( sDirRecords ) ? fs.readdirSync( sDirRecords ).sort() : null )
      .toEqual( aBefore );
  });

  // @proves s-xubr7e
  // @proves s-8pqezj
  // @proves s-ofjnmo
  /* {#ut-lu6h6d} */ test( "always returns the globally installed command, including in Concord's source checkout", () => {
    fWrite( "package.json", JSON.stringify({ name: "an-adopting-project" }));
    fWrite( "bin/concord", "#!/usr/bin/env node\n" );
    const aAdopting = JSON.parse( fsRunDirect( "--next" ).stdout );
    expect( aAdopting.next_command ).toBe( "concord migrate link-refine --next" );

    fWrite( "package.json", JSON.stringify({ name: "@debonet/concord" }));
    const aNext = JSON.parse( fsRun( "--next" ).stdout );
    expect( aNext.next_command ).toBe( "concord migrate link-refine --next" );
    const aLast = fsRun( "--mark", aNext.candidate.review_id, "keep" );
    const aData = JSON.parse( aLast.stdout );
    expect( aData.next_command ).toBe( "concord migrate link-refine --next" );
    expect( JSON.parse( fsRunDirect( "--next" ).stdout ).next_command )
      .toBe( "concord migrate link-refine --next" );

    const aSecond = JSON.parse( fsRun( "--next" ).stdout );
    expect( aSecond.candidate.relationship ).toBe( "tested-by" );
    fsRun( "--mark", aSecond.candidate.review_id, "keep" );
    const aFileLast = JSON.parse( fsRun( "--next" ).stdout );
    expect( aFileLast.candidate.relationship ).toBe( "checks" );
    expect( aFileLast.file_complete ).toBe( true );

    const aLastShard = [ "1/2", "2/2" ].map(( sShard ) => ({
      sShard,
      aResult: JSON.parse( fsRun( "--next", "--shard", sShard ).stdout )
    })).find(( a ) => (
      a.aResult.available
        && a.aResult.candidate.review_id === aFileLast.candidate.review_id
    ));
    expect( aLastShard ).toBeDefined();
    expect( aLastShard.aResult.file_complete ).toBe( true );
    expect( aLastShard.aResult.next_command ).toBe(
      "concord diagnostics && concord migrate link-refine --next"
        + " --shard " + aLastShard.sShard
    );
  });

  // @proves s-b0zh9k
  /* {#ut-xquemh} */ test( "keeps review ids stable across unrelated line shifts", () => {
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

  // @proves s-5ep1ix
  /* {#ut-p5yma8} */ test( "does not queue a link that is already in a source body group", () => {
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

  // @proves s-6s6cvb
  /* {#ut-vokw2d} */ test( "direct next reports an empty link-refinement queue", () => {
    fWrite( "src/a.js", "const cleanA = true;\n" );
    fWrite( "src/b.js", "const cleanB = true;\n" );
    let sOut = "", sErr = "";

    const nExit = fzLinkRefine(
      [ "--next" ], sDirFixture,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
    );

    expect( nExit ).toBe( 0 );
    expect( sErr ).toBe( "" );
    expect( JSON.parse( sOut )).toMatchObject({
      available: false,
      message: "No unreviewed eligible code links remain.",
      remaining_count: 0,
      next_command: null
    });
  });

});
