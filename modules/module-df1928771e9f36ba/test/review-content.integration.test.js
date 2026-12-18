"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fsWithoutConcordTiming } = require( "../../../test/concord-fixture.js" );
const {
  fzMain, faCandidates, faContext, faRelationships, fsReviewId, faOptions,
  fsClaimStorePath, faReadClaims
} = require(
  "../scripts/review-content.js"
);

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );
const sDirFixture = path.join( sDirRepo, "tmp", "review-content-" + process.pid );

const fWrite = ( sPathRel, sText ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

const fWriteTree = () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  [ "specs", "intent", "guidance", "test", "src", "tmp" ].forEach(( sDir ) => (
    fs.mkdirSync( path.join( sDirFixture, sDir ), { recursive: true })
  ));
  fWrite( "concord.json", JSON.stringify({
    name: "Content review fixture",
    spec_directories: [ "specs" ], intent_directories: [ "intent" ],
    guidance_directories: [ "guidance" ],
    suites: [ { name: "root", directories: [ "test" ]} ],
    languages: [ "javascript" ], read_directories: [ "src" ],
    ignored_directories: [], record_file: "test/record.jsonl"
  }) + "\n" );
  fWrite( "intent/goals.md", "# Goals\n\n* {#m-aaaaaa} USER: \\\"Make the widget blue.\\\"\n" );
  fWrite( "specs/widget.md", "# Widget\n\n## Rendering\n\n* {#s-bbbbbb <m-aaaaaa} The widget uses a blue background.\n" );
};

const faRun = ( vsArg = [], aDeps = {} ) => {
  let sOut = "", sErr = "";
  const nExit = fzMain(
    vsArg, sDirFixture,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, aDeps
  );
  return { nExit, sOut, sErr };
};
const faJson = ( aRun ) => JSON.parse( aRun.sOut );

// @proves s-d7g2bp
// @proves s-emf3el
// @proves s-5ka78f
// @proves s-ahh18p
// @proves s-ieouo3
// @proves s-u0vjti
/* {#it-gwkdk9} */ test( "content candidates include each current statement and motive with evidence", () => {
  fWriteTree();
  const vaCandidate = faCandidates( sDirFixture, { vaMarker: [
    { sType: "s", sId: "s-aaaaaa", sPath: "specs/widget.md", nLine: 5,
      sHash: "hash-a", sText: "obligation", sTextIncluded: "obligation" },
    { sType: "m", sId: "m-bbbbbb", sPath: "intent/goals.md", nLine: 3,
      sHash: "hash-b", sText: "human words", sTextIncluded: "human words" },
    { sType: "p", sId: "p-cccccc", sPath: "specs/widget.md", nLine: 4, sText: "pointer" },
    { sType: "s", sId: null, sPath: "specs/widget.md", nLine: 5, sText: "placeholder" }
  ], aRootRefs: {
    vaList: [ { aMarker: { sId: "s-aaaaaa", sType: "s",
      sPath: "specs/widget.md", nLine: 5, sText: "obligation" }, sReason: null,
      vaRef: [ { aTarget: { sId: "m-bbbbbb", sType: "m",
        sPath: "intent/goals.md", nLine: 3, sText: "human words" }, sReason: null } ] } ],
    vaInclusion: []
  }});
  assert.deepStrictEqual( vaCandidate.map(( aItem ) => aItem.type ), [ "motive", "statement" ] );
  assert.match( vaCandidate[ 1 ].criteria, /independently testable obligation/ );
  assert.match( vaCandidate[ 0 ].criteria, /human-source context/ );
  assert.match( vaCandidate[ 0 ].marked_line, /#m-aaaaaa/ );
  assert.match( vaCandidate[ 0 ].human_source_context.join( "\n" ), /Make the widget blue/ );
  assert.deepStrictEqual( vaCandidate[ 1 ].roots.map(( aRoot ) => aRoot.semantic_id ), [ "m-bbbbbb" ] );
  assert.deepStrictEqual( vaCandidate[ 0 ].derived_statements.map(( aChild ) => aChild.semantic_id ), [ "s-aaaaaa" ] );
  assert.match( vaCandidate[ 1 ].content_hash, /^[a-f0-9]{64}$/ );
  assert.strictEqual( fsReviewId({ sType: "s", sId: "s-aaaaaa", sHash: "same" }),
    fsReviewId({ sType: "s", sId: "s-aaaaaa", sHash: "same" }) );
  assert.notStrictEqual( fsReviewId({ sType: "s", sId: "s-aaaaaa", sHash: "same" }, { context: "before" }),
    fsReviewId({ sType: "s", sId: "s-aaaaaa", sHash: "same" }, { context: "changed" }) );
  assert.match( fs.readFileSync( path.join( sDirRepo, "roles/content-reviewer.md" ), "utf8" ),
    /read-only/i );
});

// @proves s-5woy4l
// @proves s-kxbyu7
// @proves s-jhfhgy
// @proves s-hdzg7h
// @proves s-ptcspv
// @proves s-7hxhcm
// @proves s-ps31xh
// @proves s-z7aqfl
/* {#it-f1anv3} */ test( "review-content counts, atomically hands out distinct candidates and records verdicts", async () => {
  fWriteTree();
  const sBefore = fs.readFileSync( path.join( sDirFixture, "specs/widget.md" ), "utf8" );
  assert.deepStrictEqual( faRun([ "--count" ]), { nExit: 0, sOut: "2\n", sErr: "" } );
  const aFirst = faJson( faRun([ "--nextreview" ]));
  const aSecond = faJson( faRun([ "--nextreview" ]));
  const fValidate = () => {
    const aResult = require( "child_process" ).spawnSync(
      process.execPath,
      [ path.join( sDirRepo, "bin", "concord" ), "validate" ],
      { cwd: sDirFixture, encoding: "utf8" }
    );
    return {
      status: aResult.status, stdout: aResult.stdout,
      stderr: fsWithoutConcordTiming( aResult.stderr )
    };
  };
  const aValidationBefore = fValidate();
  assert.notStrictEqual( aFirst.candidate.id, aSecond.candidate.id );
  assert.strictEqual( aFirst.remaining_count, 1 );
  assert.strictEqual( aSecond.remaining_count, 0 );
  assert.strictEqual( faRun([ "--count" ]).sOut, "0\n" );
  assert.match( aFirst.instructions, /content-reviewer/ );
  assert.match( aFirst.instructions, /Do not edit files or record a verdict/ );
  assert.match( aFirst.review_dispatch.coordination, /coordinator records/ );
  const aNeedsNote = faRun([ "--mark", aFirst.candidate.id, "needs-splitting" ]);
  assert.strictEqual( aNeedsNote.nExit, 2 );
  assert.match( aNeedsNote.sErr, /--note is required/ );
  const aAdequateWithoutNote = faRun([ "--mark", aFirst.candidate.id, "adequate" ]);
  assert.strictEqual( aAdequateWithoutNote.nExit, 2 );
  assert.match( aAdequateWithoutNote.sErr, /--note is required/ );
  const aMarked = faJson( faRun([
    "--mark", aFirst.candidate.id, "adequate", "--note", "One obligation with a single outcome."
  ]));
  assert.strictEqual( aMarked.recorded, true );
  const aSecondMarked = faJson( faRun([
    "--mark", aSecond.candidate.id, "adequate", "--note", "The motive preserves its full context."
  ]));
  assert.strictEqual( aSecondMarked.recorded, true );
  assert.strictEqual( faRun([ "--count" ]).sOut, "0\n" );
  assert.deepStrictEqual( fValidate(), aValidationBefore );
  assert.strictEqual( fs.readFileSync( path.join( sDirFixture, "specs/widget.md" ), "utf8" ), sBefore );

  fWriteTree();
  const fClaim = () => new Promise(( fResolve, fReject ) => {
    const child = require( "child_process" ).spawn(
      process.execPath,
      [ path.join( sDirRepo, "bin", "concord" ), "review-content", "--nextreview" ],
      { cwd: sDirFixture }
    );
    let sOut = "", sErr = "";
    child.stdout.on( "data", ( sChunk ) => { sOut += sChunk; });
    child.stderr.on( "data", ( sChunk ) => { sErr += sChunk; });
    child.on( "error", fReject );
    child.on( "close", ( nCode ) => nCode === 0
      ? fResolve( JSON.parse( sOut )) : fReject( new Error( sErr )));
  });
  const [ aClaimOne, aClaimTwo ] = await Promise.all([ fClaim(), fClaim() ]);
  assert.notStrictEqual( aClaimOne.candidate.id, aClaimTwo.candidate.id );

  fWriteTree();
  const aChildProcess = require( "child_process" );
  aChildProcess.execFileSync( "git", [ "init", "--quiet" ], { cwd: sDirFixture });
  const sGitCommon = aChildProcess.execFileSync(
    "git", [ "rev-parse", "--git-common-dir" ],
    { cwd: sDirFixture, encoding: "utf8" }
  ).trim();
  const sCommonRoot = path.dirname( path.resolve( sDirFixture, sGitCommon ));
  assert.strictEqual(
    fsClaimStorePath( sDirFixture ),
    path.join( sCommonRoot, "tmp", "concord-content-review-claims.json" )
  );
});

// @proves s-emf3el
// @proves s-jhfhgy
/* {#it-7kznj6} */ test( "changed review context produces a new candidate even when the statement text is unchanged", () => {
  fWriteTree();
  const aFirst = faJson( faRun([ "--nextreview" ]));
  const aSecond = faJson( faRun([ "--nextreview" ]));
  const aStatement = [ aFirst.candidate, aSecond.candidate ]
    .find(( aCandidate ) => aCandidate.semantic_id === "s-bbbbbb" );
  assert.ok( aStatement );
  faRun([ "--mark", aStatement.id, "adequate", "--note", "One stated behavior." ]);
  fWrite( "specs/widget.md", "# Widget\n\n## Color rendering\n\n* {#s-bbbbbb <m-aaaaaa} The widget uses a blue background.\n" );
  assert.strictEqual( faRun([ "--count" ]).sOut, "1\n" );
  const aChanged = faJson( faRun([ "--nextreview" ]));
  assert.notStrictEqual( aChanged.candidate.id, aStatement.id );
  assert.strictEqual( aChanged.candidate.text, aStatement.text );
  assert.match( JSON.stringify( aChanged.candidate.context ), /Color rendering/ );
});

// @proves s-d7r8mf
// @proves s-kjlp5v
// @proves s-65go90
// @proves s-pwk5mn
// @proves s-nnu108
// @proves s-1xokz9
// @proves s-6lhni1
/* {#it-iwlmc7} */ test( "review-content command and migration workflow are available to projects", () => {
  fWriteTree();
  const aResult = require( "child_process" ).spawnSync(
    process.execPath,
    [ path.join( sDirRepo, "bin", "concord" ), "review-content", "--count" ],
    { cwd: sDirFixture, encoding: "utf8" }
  );
  assert.strictEqual( aResult.status, 0, aResult.stderr );
  assert.strictEqual( aResult.stdout, "2\n" );

  const sMigration = fs.readFileSync(
    path.join( sDirRepo, "docs/migration-20261203.md" ), "utf8"
  );
  assert.match( sMigration, /Concord 0\.0\.9 added `concord review-content`/ );
  assert.match( sMigration, /Before recording this migration as complete/ );
  assert.match( sMigration, /review every current motive and\s+specification statement/i );
  assert.match( sMigration, /Resolve every verdict other than `adequate`/ );
  assert.match( sMigration, /`human-clarification` or `unclear`, ask the human/ );
  assert.match( sMigration, /Do not mark the migration complete while the\s+clarification is outstanding/ );
  assert.match( sMigration, /Review every new or changed candidate produced by remediation/ );
  assert.match( sMigration, /If human clarification remains outstanding,\s+leave the recorded migration date before 2026-12-03/ );
});

// @proves s-air9kq
// @proves s-hdc30x
/* {#it-zfaj1q} */ test( "candidate discovery tolerates missing source context and dangling relationship endpoints", () => {
  const aMarker = {
    sType: "s", sId: "s-aaaaaa", sPath: "specs/removed.md", nLine: 4,
    sText: "retained indexed statement", sTextIncluded: "retained indexed statement"
  };
  const vaCandidate = faCandidates( sDirFixture, {
    vaMarker: [ aMarker ],
    aRootRefs: {
      vaList: [{
        aMarker, sReason: null,
        vaRef: [{ aTarget: undefined, sReason: null }]
      }],
      vaInclusion: [{ aTarget: undefined, aMarker: undefined, sReason: null }]
    }
  });
  assert.strictEqual( vaCandidate.length, 1 );
  assert.strictEqual( vaCandidate[ 0 ].text, "retained indexed statement" );
  assert.strictEqual( vaCandidate[ 0 ].heading, null );
  assert.strictEqual( vaCandidate[ 0 ].context, null );
  assert.deepStrictEqual( vaCandidate[ 0 ].roots, [] );
  assert.deepStrictEqual( vaCandidate[ 0 ].derived_statements, [] );
});

// @proves s-lne4ix
// @proves s-g9swct
/* {#it-457byo} */ test( "review-content validates cooldown durations and rejects invalid command arguments", () => {
  assert.deepStrictEqual( faOptions([]), { sMode: "count", nSince: 3600000 });
  assert.strictEqual( faOptions([ "--count", "--since", "0" ]).nSince, 0 );
  assert.strictEqual( faOptions([ "--nextreview", "--since", "2h" ]).nSince, 7200000 );
  for( const vaArg of [
    [ "--count", "--since", "-1h" ], [ "--count", "--since", "1w" ],
    [ "--count", "--since", "999999999999999999999d" ],
    [ "--nextreview", "extra" ], [ "--count", "--since", "1h", "extra" ],
    [ "--mark", "content-0000000000000000", "unknown" ],
    [ "--mark", "content-0000000000000000", "adequate", "--note", "" ],
    [ "--unknown" ]
  ]){
    assert.strictEqual( faOptions( vaArg ), null, vaArg.join( " " ));
  }
  fWriteTree();
  const aInvalid = faRun([ "--count", "--since", "nonsense" ]);
  assert.strictEqual( aInvalid.nExit, 2 );
  assert.match( aInvalid.sErr, /usage: concord review-content/ );
  assert.strictEqual( aInvalid.sOut, "" );
});

// @proves s-cvhrd8
// @proves s-x75lvl
// @proves s-hibvrr
/* {#it-2qgove} */ test( "review-content reports invalid configuration and persistent state without overwriting it", () => {
  fWriteTree();
  const sConfig = path.join( sDirFixture, "concord.json" );
  fs.writeFileSync( sConfig, "{ broken json\n" );
  const sReviews = path.join( sDirFixture, ".concord/content-reviews" );
  fs.mkdirSync( sReviews, { recursive: true });
  const sReviewSentinel = path.join( sReviews, "sentinel.json" );
  fs.writeFileSync( sReviewSentinel, "review state\n" );
  const sClaimsSentinel = path.join( sDirFixture, "tmp/concord-content-review-claims.json" );
  fs.writeFileSync( sClaimsSentinel, "handout state\n" );
  const aConfig = faRun([ "--count" ]);
  assert.strictEqual( aConfig.nExit, 2 );
  assert.match( aConfig.sErr, /review-content:/ );
  assert.strictEqual( aConfig.sOut, "" );
  assert.strictEqual( fs.readFileSync( sReviewSentinel, "utf8" ), "review state\n" );
  assert.strictEqual( fs.readFileSync( sClaimsSentinel, "utf8" ), "handout state\n" );

  fWriteTree();
  fs.mkdirSync( path.join( sDirFixture, ".concord" ), { recursive: true });
  const sState = path.join( sDirFixture, ".concord/content-reviews" );
  fs.writeFileSync( sState, "not a directory" );
  const aUnreadableState = faRun([ "--count" ]);
  assert.strictEqual( aUnreadableState.nExit, 2 );
  assert.match( aUnreadableState.sErr, /could not be read/ );
  assert.strictEqual( aUnreadableState.sOut, "" );
  assert.strictEqual( fs.readFileSync( sState, "utf8" ), "not a directory" );

  fWriteTree();
  const sRecords = path.join( sDirFixture, ".concord/content-reviews" );
  fs.mkdirSync( sRecords, { recursive: true });
  fs.writeFileSync( path.join( sRecords, "bad.json" ), "{ broken json\n" );
  const aBadJson = faRun([ "--count" ]);
  assert.strictEqual( aBadJson.nExit, 2 );
  assert.match( aBadJson.sErr, /is not valid JSON/ );

  fWriteTree();
  fs.mkdirSync( sRecords, { recursive: true });
  fs.writeFileSync( path.join( sRecords, "bad.json" ), JSON.stringify({
    version: 1, id: "wrong-id", verdict: "adequate", content_hash: "x",
    note: "evidence", reviewed_at: new Date().toISOString()
  }) );
  const aBadShape = faRun([ "--count" ]);
  assert.strictEqual( aBadShape.nExit, 2 );
  assert.match( aBadShape.sErr, /has an invalid format/ );

  fWriteTree();
  const sClaims = path.join( sDirFixture, "tmp/concord-content-review-claims.json" );
  fs.writeFileSync( sClaims, JSON.stringify([ "not a claims object" ]) );
  const aBadClaims = faRun([ "--count" ]);
  assert.strictEqual( aBadClaims.nExit, 2 );
  assert.match( aBadClaims.sErr, /claim queue has an invalid format/ );
  assert.strictEqual( fs.readFileSync( sClaims, "utf8" ), JSON.stringify([ "not a claims object" ]) );

  fWriteTree();
  fs.writeFileSync( sClaims, JSON.stringify({
    "content-0000000000000000": "not a timestamp"
  }) );
  const fDateParse = Date.parse;
  const vsParsedClaim = [];
  Date.parse = ( sValue ) => {
    vsParsedClaim.push( sValue );
    return fDateParse( sValue );
  };
  let aBadClaimValue;
  try { aBadClaimValue = faRun([ "--count" ]); }
  finally { Date.parse = fDateParse; }
  assert.deepStrictEqual( vsParsedClaim, [ "not a timestamp" ] );
  assert.strictEqual( aBadClaimValue.nExit, 2 );
  assert.match( aBadClaimValue.sErr, /claim queue has an invalid format/ );

  fWriteTree();
  fWrite( "specs/widget.md", "# Widget\n\n"
    + "* {#s-bbbbbb <m-aaaaaa} The widget uses a blue background.\n"
    + "* {#p-dddddd >specs/missing.md} The missing pointer exercises file lookup.\n" );
  fs.mkdirSync( path.join( sDirFixture, ".git" ), { recursive: true });
  const aChildProcess = require( "child_process" );
  const fExecFileSync = aChildProcess.execFileSync;
  aChildProcess.execFileSync = () => { throw new Error( "git metadata unavailable" ); };
  try {
    assert.strictEqual( fsClaimStorePath( sDirFixture ), sClaims );
    const aNoGit = faRun([ "--count" ]);
    assert.deepStrictEqual( aNoGit, { nExit: 0, sOut: "2\n", sErr: "" } );
  } finally { aChildProcess.execFileSync = fExecFileSync; }
});

// @proves s-g9swct
/* {#it-jitpfd} */ test( "review-content CLI wrapper forwards argument diagnostics to stderr", () => {
  fWriteTree();
  const aResult = require( "child_process" ).spawnSync(
    process.execPath,
    [ path.join( sDirRepo, "bin", "review-content" ), "--unknown" ],
    { cwd: sDirFixture, encoding: "utf8" }
  );
  assert.strictEqual( aResult.status, 2 );
  assert.strictEqual( aResult.stdout, "" );
  assert.match( aResult.stderr, /usage: concord review-content/ );
});
