"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const {
  fzMain, faCandidates, faContext, faRelationships, fsReviewId, faOptions,
  fsClaimStorePath, faReadClaims
} = require(
  "../scripts/review-content.js"
);

const sDirRepo = path.join( __dirname, "../../.." );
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

// @proves s-z7aqfl
/* {#ut-6rzjku} */ test( "recording an advisory content verdict changes review state but not project specs", () => {
  fWriteTree();
  const sSpecPath = path.join( sDirFixture, "specs/widget.md" );
  const sBefore = fs.readFileSync( sSpecPath, "utf8" );
  const sId = "content-aaaaaaaaaaaaaaaa";
  const aResult = faRun([
    "--mark", sId, "adequate", "--note", "The statement is one obligation."
  ], {
    faBuildCandidateIndex: () => [{
      id: sId, semantic_id: "s-bbbbbb", content_hash: "abc123"
    }]
  });

  assert.strictEqual( aResult.nExit, 0, aResult.sErr );
  assert.strictEqual( fs.readFileSync( sSpecPath, "utf8" ), sBefore );
  assert.ok( fs.existsSync( path.join(
    sDirFixture, ".concord", "content-reviews", sId + ".json"
  )));
});

// @proves s-air9kq
/* {#ut-zmo6d5} */ test( "missing source context returns null heading and context", () => {
  const aContext = faContext( sDirFixture, {
    sPath: "specs/missing.md", nLine: 4
  });
  assert.deepStrictEqual( aContext, { heading: null, context: null } );
});

// @proves s-hdc30x
/* {#ut-hand8g} */ test( "relationship evidence omits absent endpoints", () => {
  const aMarker = { sType: "s", sId: "s-aaaaaa" };
  const aResult = faRelationships( aMarker, { aRootRefs: {
    vaList: [{
      aMarker, sReason: null,
      vaRef: [{ aTarget: undefined, sReason: null }]
    }],
    vaInclusion: [{ aTarget: undefined, aMarker: undefined, sReason: null }]
  }});
  assert.deepStrictEqual( aResult, { roots: [], derivedStatements: [] } );
});

// @proves s-d7g2bp
// @proves s-5ka78f
// @proves s-ahh18p
// @proves s-ieouo3
// @proves s-air9kq
// @proves s-hdc30x
/* {#ut-khbjdo} */ test( "candidate construction preserves supplied context and relationship evidence", () => {
  const aStatement = {
    sType: "s", sId: "s-aaaaaa", sPath: "specs/widget.md", nLine: 5,
    sText: "statement body", sTextIncluded: "complete marked statement"
  };
  const aMotive = {
    sType: "m", sId: "m-bbbbbb", sPath: "intent/goals.md", nLine: 3,
    sText: "motive body", sTextIncluded: "verbatim human intent"
  };
  const aModel = { vaMarker: [ aStatement, aMotive ] };
  const fContext = ( sRoot, aMarker ) => ({
    heading: "## Behavior",
    markedLine: "* {#" + aMarker.sId + "} " + aMarker.sTextIncluded,
    context: [{ line: aMarker.nLine, text: aMarker.sTextIncluded }]
  });
  const fRelationships = ( aMarker ) => aMarker.sType === "s"
    ? { roots: [{ semantic_id: "m-root" }], derivedStatements: [] }
    : { roots: [], derivedStatements: [{ semantic_id: "s-child" }] };
  const vaCandidate = faCandidates( sDirFixture, aModel, {
    faContext: fContext,
    faRelationships: fRelationships,
    fsReviewId: ( aMarker ) => "content-" + aMarker.sId,
    fsEvidenceHash: () => "a".repeat( 64 )
  });
  assert.deepStrictEqual( vaCandidate.map(( aItem ) => aItem.semantic_id ), [
    "m-bbbbbb", "s-aaaaaa"
  ]);
  const aIntent = vaCandidate[ 0 ];
  assert.strictEqual( aIntent.marked_line, "* {#m-bbbbbb} verbatim human intent" );
  assert.strictEqual( aIntent.heading, "## Behavior" );
  assert.deepStrictEqual( aIntent.human_source_context, [ "verbatim human intent" ] );
  assert.deepStrictEqual( aIntent.derived_statements, [{ semantic_id: "s-child" }] );
  assert.match( aIntent.criteria, /do not guess/i );
  const aRequirement = vaCandidate[ 1 ];
  assert.strictEqual( aRequirement.path, "specs/widget.md" );
  assert.strictEqual( aRequirement.content_hash, "a".repeat( 64 ) );
  assert.deepStrictEqual( aRequirement.roots, [{ semantic_id: "m-root" }] );
  assert.match( aRequirement.criteria, /independently testable obligation/ );
});

// @proves s-lne4ix
/* {#ut-bnz4fh} */ test( "duration parser converts each supported unit and rejects invalid or overflowing values", () => {
  for( const [ sDuration, nMilliseconds ] of [
    [ "0", 0 ], [ "1s", 1000 ], [ "2m", 120000 ],
    [ "3h", 10800000 ], [ "4d", 345600000 ]
  ]){
    assert.strictEqual(
      faOptions([ "--count", "--since", sDuration ]).nSince,
      nMilliseconds,
      sDuration
    );
  }
  for( const sDuration of [
    "-1h", "1w", "999999999999999999999d"
  ]){
    assert.strictEqual(
      faOptions([ "--count", "--since", sDuration ]),
      null,
      sDuration
    );
  }
});

// @proves s-g9swct
/* {#ut-dpp76m} */ test( "review-content option parser rejects unsupported or incomplete arguments", () => {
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
});

// @proves s-cvhrd8
// @proves s-x75lvl
// @proves s-hibvrr
// @proves s-lrj6fy
/* {#ut-xyqpll} */ test( "review-content command refuses invalid inputs without state changes and claims locally without Git", () => {
  fWriteTree();
  const sConfig = path.join( sDirFixture, "concord.json" );
  fs.unlinkSync( sConfig );
  const aMissingConfig = faRun([ "--count" ]);
  assert.strictEqual( aMissingConfig.nExit, 2 );
  assert.strictEqual( aMissingConfig.sOut, "" );
  assert.match( aMissingConfig.sErr, /review-content:/ );
  assert.strictEqual( fs.existsSync( path.join( sDirFixture, ".concord" )), false );

  fWriteTree();
  const sState = path.join( sDirFixture, ".concord/content-reviews" );
  fs.mkdirSync( sState, { recursive: true });
  const sRecord = path.join( sState, "bad.json" );
  fs.writeFileSync( sRecord, "{ invalid JSON\n" );
  const aInvalidState = faRun([ "--count" ]);
  assert.strictEqual( aInvalidState.nExit, 2 );
  assert.strictEqual( aInvalidState.sOut, "" );
  assert.match( aInvalidState.sErr, /is not valid JSON/ );
  assert.strictEqual( fs.readFileSync( sRecord, "utf8" ), "{ invalid JSON\n" );

  fWriteTree();
  const aHandout = faRun([ "--nextreview" ]);
  assert.strictEqual( aHandout.nExit, 0 );
  assert.strictEqual( aHandout.sErr, "" );
  const aPayload = faJson( aHandout );
  assert.ok( aPayload.candidate );
  assert.ok( aPayload.candidate.semantic_id );
  assert.strictEqual( fs.existsSync( path.join( sDirFixture, ".git" )), false );
  const sClaims = path.join( sDirFixture, "tmp/concord-content-review-claims.json" );
  const aClaims = JSON.parse( fs.readFileSync( sClaims, "utf8" ));
  assert.strictEqual( typeof aClaims[ aPayload.candidate.id ], "string" );
  assert.strictEqual( fs.existsSync( path.join( sDirFixture, ".concord" )), false );

  fWriteTree();
  const sReview = path.join(
    sDirFixture, ".concord/content-reviews/content-0123456789abcdef.json"
  );
  fs.mkdirSync( path.dirname( sReview ), { recursive: true });
  fs.writeFileSync( sReview, JSON.stringify({
    version: 1, id: "content-0123456789abcdef", semantic_id: "s-bbbbbb",
    content_hash: "previous", verdict: "adequate", note: "prior review",
    reviewed_at: "2026-12-09T12:00:00.000Z"
  }) );
  const sClaimsState = path.join(
    sDirFixture, "tmp/concord-content-review-claims.json"
  );
  fs.writeFileSync( sClaimsState, JSON.stringify({
    "content-0123456789abcdef": "2026-12-09T12:00:00.000Z"
  }) );
  const sReviewBefore = fs.readFileSync( sReview, "utf8" );
  const sClaimsBefore = fs.readFileSync( sClaimsState, "utf8" );
  const aDeps = { faBuildCandidateIndex: () => {
    throw new Error( "simulated candidate index failure" );
  } };
  for( const vsArg of [
    [ "--count" ], [ "--nextreview" ],
    [ "--mark", "content-0123456789abcdef", "adequate", "--note", "replacement" ]
  ]){
    const aIndexFailure = faRun( vsArg, aDeps );
    assert.strictEqual( aIndexFailure.nExit, 2 );
    assert.strictEqual( aIndexFailure.sOut, "" );
    assert.match( aIndexFailure.sErr, /could not build candidate index: simulated candidate index failure/ );
    assert.strictEqual( fs.readFileSync( sReview, "utf8" ), sReviewBefore );
    assert.strictEqual( fs.readFileSync( sClaimsState, "utf8" ), sClaimsBefore );
    assert.strictEqual( fs.existsSync( sClaimsState + ".lock" ), false );
  }
});

// @proves s-cvhrd8
/* {#ut-i2lt06} */ test( "claim reader accepts absent and valid state, and rejects unreadable or invalid data without changing it", () => {
  fWriteTree();
  const sClaims = path.join( sDirFixture, "tmp/concord-content-review-claims.json" );
  assert.deepStrictEqual( faReadClaims( sClaims ), {} );

  const aValidClaims = { "content-1234567890abcdef": "2026-12-09T12:00:00.000Z" };
  fs.writeFileSync( sClaims, JSON.stringify( aValidClaims ) );
  assert.deepStrictEqual( faReadClaims( sClaims ), aValidClaims );

  for( const [ sText, rError ] of [
    [ "{ broken json\n", SyntaxError ],
    [ "[]", /claim queue has an invalid format/ ],
    [ "{\"content-1234567890abcdef\":\"not a timestamp\"}", /claim queue has an invalid format/ ]
  ]){
    fs.writeFileSync( sClaims, sText );
    assert.throws( () => faReadClaims( sClaims ), rError );
    assert.strictEqual( fs.readFileSync( sClaims, "utf8" ), sText );
  }
});

// @proves s-hdzg7h
/* {#ut-00iyo9} */ test( "claim store path uses the common repository root for Git worktrees", () => {
  fWriteTree();
  require( "child_process" ).execFileSync( "git", [ "init", "--quiet" ], {
    cwd: sDirFixture
  });
  const sGitCommon = require( "child_process" ).execFileSync(
    "git", [ "rev-parse", "--git-common-dir" ],
    { cwd: sDirFixture, encoding: "utf8" }
  ).trim();
  const sCommonRoot = path.dirname( path.resolve( sDirFixture, sGitCommon ));
  assert.strictEqual( fsClaimStorePath( sDirFixture ), path.join(
    sCommonRoot, "tmp", "concord-content-review-claims.json"
  ));
});

// @proves s-pbwngn
// @proves s-5ocq59
// @proves s-g3i5d4
// @proves s-g9swct
/* {#ut-mmrsue} */ test( "review-content rejects unknown and stale verdict ids and reports write failures", () => {
  fWriteTree();
  const aInvalid = faRun([ "--count", "--since", "nonsense" ]);
  assert.strictEqual( aInvalid.nExit, 2 );
  assert.match( aInvalid.sErr, /usage: concord review-content/ );
  assert.strictEqual( aInvalid.sOut, "" );
  assert.strictEqual( fs.existsSync( path.join(
    sDirFixture, ".concord/content-reviews"
  )), false, "invalid arguments do not create or modify review state" );

  fWriteTree();
  const aUnknown = faRun([
    "--mark", "content-0000000000000000", "adequate", "--note", "reviewed"
  ]);
  assert.strictEqual( aUnknown.nExit, 2 );
  assert.match( aUnknown.sErr, /no current candidate/ );
  assert.strictEqual( fs.existsSync( path.join(
    sDirFixture, ".concord/content-reviews/content-0000000000000000.json"
  )), false );

  const aHandout = faJson( faRun([ "--nextreview" ]));
  const sStaleId = aHandout.candidate.id;
  fWrite( "specs/widget.md", "# Widget\n\n## Rendering\n\n* {#s-bbbbbb <m-aaaaaa} The widget uses a red background.\n" );
  const aStale = faRun([ "--mark", sStaleId, "adequate", "--note", "old evidence" ]);
  assert.strictEqual( aStale.nExit, 2 );
  assert.match( aStale.sErr, /no current candidate/ );
  assert.strictEqual( fs.existsSync( path.join(
    sDirFixture, `.concord/content-reviews/${sStaleId}.json`
  )), false );

  fWriteTree();
  const aCandidate = faJson( faRun([ "--nextreview" ])).candidate;
  const fsRenameSync = fs.renameSync;
  fs.renameSync = ( sFrom, sTo ) => {
    if( sTo.includes( ".concord/content-reviews/" )){
      const aError = new Error( "simulated storage denial" );
      aError.code = "EACCES";
      throw aError;
    }
    return fsRenameSync( sFrom, sTo );
  };
  let aWriteFailure;
  try {
    aWriteFailure = faRun([
      "--mark", aCandidate.id, "adequate", "--note", "valid evidence"
    ]);
  } finally { fs.renameSync = fsRenameSync; }
  assert.strictEqual( aWriteFailure.nExit, 2 );
  assert.match( aWriteFailure.sErr, /could not record verdict: simulated storage denial/ );
  assert.strictEqual( fs.existsSync( path.join(
    sDirFixture, `.concord/content-reviews/${aCandidate.id}.json`
  )), false );
});

// @proves s-pbwngn
// @proves s-5ocq59
/* {#ut-rjz603} */ test( "review-content recovers from a timed-out handout lock without reporting a count", () => {
  fWriteTree();
  const sLock = fsClaimStorePath( sDirFixture ) + ".lock";
  fs.mkdirSync( sLock, { recursive: true });
  const aResult = faRun([ "--count" ]);
  assert.strictEqual( aResult.nExit, 2 );
  assert.strictEqual( aResult.sOut, "" );
  assert.match( aResult.sErr, /timed out waiting for the shared claim queue lock/ );
  assert.strictEqual( fs.existsSync( sLock ), true );
});
