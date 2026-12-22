"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const childProcess = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { promisify } = require( "util" );
const execFile = promisify( require( "child_process" ).execFile );
const { fsHashForText } = require( "../../module-df1928771e9f36ba/artifact-model/scripts/artifact-text-identity.js" );
const { fzMain } = require( "../scripts/find-conflicts.js" );
const { faCandidatePairs, fsConflictId }
  = require( "../scripts/find-conflicts-scoring.js" );
const { fzClaimNext }
  = require( "../scripts/find-conflicts-workflow.js" );
const { fsClaimStorePath }
  = require( "../scripts/find-conflicts-claim-store.js" );
const { faReadReview }
  = require( "../scripts/find-conflicts-review-store.js" );
const { fsReportHuman }
  = require( "../scripts/find-conflicts-report.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = path.join( sDirRepo, "tmp", "spec-conflicts-unit-" + process.pid );

const fWrite = ( sPathRel, sText ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

const fHash = ( sText ) => fsHashForText( sText.replace( /\s+/g, " " ).trim());

const faRun = ( vsArg = [] ) => {
  let sOut = "", sErr = "";
  const nExit = fzMain(
    vsArg, sDirFixture,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
  );
  return { nExit, sOut, sErr };
};

const faClaims = () => [
  { sId: "s-aaa001", sText: "The service accepts an empty upload request.", sUnit: "same", bImpl: true },
  { sId: "s-bbb001", sText: "The service rejects an empty upload request.", sUnit: "same", bImpl: true },
  { sId: "s-ccc001", sText: "A separate component accepts an empty upload request.", sUnit: "other", bImpl: false },
  { sId: "s-ddd001", sText: "The service accepts an empty upload request without a body.", bImpl: false }
];

// @proves s-5mgaed
// @proves s-auhz9l
/* {#ut-wnqode} */ test( "review reader accepts versioned stores and rejects malformed stores without writing", () => {
  const sReadRoot = path.join( sDirFixture, "direct-read-review" );
  const sReviewPath = path.join( sReadRoot, "spec-conflicts.json" );
  fs.rmSync( sReadRoot, { recursive: true, force: true });
  fs.mkdirSync( sReadRoot, { recursive: true });

  try{
    expect( faReadReview( sReadRoot )).toEqual({
      sProblem: null, aReview: { version: 1, conflicts: [] }
    });
    const aReview = {
      version: 1,
      conflicts: [{
        id: "conflict-0000000000000001",
        status: "new",
        score: 0.5,
        first: { path: "specs/a.md", line: 1, statement_id: "s-a", text: "A" },
        second: { path: "specs/b.md", line: 2, statement_id: "s-b", text: "B" },
        shared_terms: [ "shared" ],
        possible_issue: "Check both claims."
      }]
    };
    fs.writeFileSync( sReviewPath, JSON.stringify( aReview ));
    expect( faReadReview( sReadRoot )).toEqual({ sProblem: null, aReview });

    [ "{ malformed\n", JSON.stringify({ version: 2, conflicts: [] }),
      JSON.stringify({ version: 1, conflicts: [{}] })
    ].forEach(( sInvalid ) => {
      fs.writeFileSync( sReviewPath, sInvalid );
      expect( faReadReview( sReadRoot ).sProblem ).toMatch( /spec-conflicts\.json/ );
      expect( fs.readFileSync( sReviewPath, "utf8" )).toBe( sInvalid );
    });
  }
  finally{
    fs.rmSync( sReadRoot, { recursive: true, force: true });
  }
});

// @proves s-szig7f
// @proves s-tiu5mc
// @proves s-7kf4xq
// @proves s-vh5m1r
// @proves s-hp3m8v
// @proves s-l6tk8o
// @proves s-ij58ip
// @proves s-u5605f
// @proves s-k4z0bs
// @proves s-uw4f3x
// @proves s-c6h4x1
// @proves s-9a4t7g
// @proves s-3jhiqw
/* {#ut-tzszhs} */ test( "fzClaimNext ranks, timestamps, reports remaining work, and safely handles empty, expired, invalid, and concurrent claims", async () => {
  const sRoot = path.join( sDirFixture, "direct-claim" );
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( sRoot, { recursive: true });
  const aCandidate = ( sId, score, sStatus = "new" ) => ({
    id: sId, status: sStatus, score,
    first: { path: `specs/${sId}.md`, line: 1, statement_id: "s-first" },
    second: { path: "specs/other.md", line: 2, statement_id: "s-second" }
  });
  const aReview = {
    conflicts: [
      aCandidate( "conflict-0000000000000001", 0.9 ),
      aCandidate( "conflict-0000000000000002", 0.8 ),
      aCandidate( "conflict-0000000000000003", 1, "open" )
    ]
  };
  const aReviewBefore = structuredClone( aReview );
  const faCall = ( sDirRoot, aData, nSince ) => {
    let sOut = "", sErr = "";
    const nExit = fzClaimNext(
      sDirRoot, aData, nSince,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
    );
    return { nExit, sOut, sErr, aResponse: sOut ? JSON.parse( sOut ) : null };
  };

  const aFirst = faCall( sRoot, aReview, 3600000 );
  expect( aFirst.nExit ).toBe( 0 );
  expect( aFirst.sErr ).toBe( "" );
  expect( aFirst.aResponse.candidate.id ).toBe( "conflict-0000000000000001" );
  expect( aFirst.aResponse.candidate.status ).toBe( "new" );
  expect( aFirst.aResponse.verdict ).toBeNull();
  expect( aFirst.aResponse.next_command ).toBeNull();
  expect( aFirst.aResponse.remaining_count ).toBe( 1 );
  expect( aFirst.aResponse.handed_out_at ).toMatch(
    /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/
  );
  expect( aFirst.aResponse.review_dispatch.agent ).toBe( "conflict-reviewer" );
  expect( aFirst.aResponse.review_dispatch.count_command )
    .toBe( "concord find-conflicts --count" );
  expect( aFirst.aResponse.review_dispatch.reviewer_start_command )
    .toBe( "concord find-conflicts --nextreview" );
  expect( aFirst.aResponse.review_dispatch.remaining_count_field )
    .toBe( "remaining_count" );
  expect( aFirst.aResponse.review_dispatch.required ).toBe( true );
  expect( aFirst.aResponse.review_dispatch.since_default ).toBe( "1h" );
  expect( aFirst.aResponse.review_dispatch.since_option )
    .toBe( "--since <duration>" );
  expect( aFirst.aResponse.review_dispatch.loop ).toEqual(
    expect.arrayContaining([
      "Run concord find-conflicts --count.",
      "Each reviewer runs concord find-conflicts --nextreview at startup, receives one candidate, reviews it and returns its verdict."
    ])
  );
  expect( aFirst.aResponse.review_dispatch.worker_report ).toEqual([
    "candidate_id", "verdict", "remaining_count", "reason", "evidence",
    "recommended_next_step"
  ]);
  expect( aFirst.aResponse.review_dispatch.verdict_rules ).toEqual({
    incorrect: "Both claims can be true.",
    confirmed_conflict: "The claims cannot both be true.",
    inconclusive: "Evidence is insufficient or the candidate is stale."
  });
  expect( aFirst.aResponse.review_dispatch.coordination )
    .toMatch( /workers do not edit project files or update spec-conflicts\.json/i );
  expect( aFirst.aResponse.review_dispatch.instructions )
    .toMatch( /never inspect or edit spec-conflicts\.json manually/i );
  expect( aFirst.aResponse.instructions )
    .toMatch( /there are likely additional conflicts to review; launch another conflict-reviewer/i );
  expect( aFirst.aResponse.instructions )
    .toMatch( /do not request another candidate/i );

  const aSecond = faCall( sRoot, aReview, 3600000 );
  expect( aSecond.aResponse.candidate.id ).toBe( "conflict-0000000000000002" );
  expect( aSecond.aResponse.remaining_count ).toBe( 0 );
  expect( aSecond.aResponse.instructions )
    .toMatch( /there are no additional candidates eligible right now/i );
  const aEmpty = faCall( sRoot, aReview, 3600000 );
  expect( aEmpty.nExit ).toBe( 0 );
  expect( aEmpty.aResponse.candidate ).toBeNull();
  expect( aEmpty.aResponse.verdict ).toBe( "not_assigned" );
  expect( aEmpty.aResponse.review_dispatch ).toBeNull();
  expect( aEmpty.aResponse.remaining_count ).toBe( 0 );
  expect( aEmpty.aResponse.handed_out_at ).toBeNull();
  expect( aEmpty.aResponse.next_command ).toBeNull();
  expect( aEmpty.aResponse.instructions )
    .toMatch( /no additional conflicts to review at this time/i );
  expect( aReview ).toEqual( aReviewBefore );

  const sCooldownRoot = path.join( sDirFixture, "direct-cooldown" );
  const aOnly = { conflicts: [ aCandidate( "conflict-0000000000000004", 0.7 ) ] };
  const sClaims = fsClaimStorePath( sCooldownRoot );
  fs.mkdirSync( path.dirname( sClaims ), { recursive: true });
  fs.writeFileSync( sClaims, JSON.stringify({
    "conflict-0000000000000004": new Date( Date.now() - 3600001 ).toISOString()
  }));
  expect( faCall( sCooldownRoot, aOnly, 3600000 ).aResponse.candidate.id )
    .toBe( "conflict-0000000000000004" );
  expect( faCall( sCooldownRoot, aOnly, 3600000 ).aResponse.candidate )
    .toBeNull();

  const sInvalidRoot = path.join( sDirFixture, "direct-invalid-claims" );
  const sInvalidClaims = fsClaimStorePath( sInvalidRoot );
  fs.mkdirSync( path.dirname( sInvalidClaims ), { recursive: true });
  fs.writeFileSync( sInvalidClaims, "[]\n" );
  const aInvalid = faCall( sInvalidRoot, aReview, 3600000 );
  expect( aInvalid.nExit ).toBe( 2 );
  expect( aInvalid.sOut ).toBe( "" );
  expect( aInvalid.sErr )
    .toBe( "find-conflicts: could not hand out candidate: claim queue has an invalid format\n" );

  const sConcurrentRoot = path.join( sDirFixture, "direct-concurrent" );
  const aConcurrentReview = {
    conflicts: [
      aCandidate( "conflict-0000000000000005", 0.9 ),
      aCandidate( "conflict-0000000000000006", 0.8 )
    ]
  };
  const sModule = path.join( sDirRepo, "modules/module-cce193eb9bd6091d/scripts/find-conflicts-workflow.js" );
  const sScript = `const { fzClaimNext } = require(${JSON.stringify( sModule )});`
    + `let s = ""; const n = fzClaimNext(${JSON.stringify( sConcurrentRoot )},`
    + `${JSON.stringify( aConcurrentReview )}, 3600000, x => s += x, x => process.stderr.write(x));`
    + `process.stdout.write(JSON.stringify({ n, a: JSON.parse(s) }));`;
  const aaConcurrent = await Promise.all([
    execFile( process.execPath, [ "-e", sScript ]),
    execFile( process.execPath, [ "-e", sScript ])
  ]).then(( aa ) => aa.map(( a ) => JSON.parse( a.stdout )));
  expect( aaConcurrent.map(( a ) => a.a.candidate.id ).sort()).toEqual([
    "conflict-0000000000000005", "conflict-0000000000000006"
  ]);
  expect( aaConcurrent.map(( a ) => a.a.remaining_count ).sort())
    .toEqual([ 0, 1 ]);
});

// @proves s-run5j3
// @proves s-x5iowz
// @proves s-of7uc3
// @proves s-9zm2bs
// @proves s-490dus
// @proves s-rh8mff
// @proves s-iixdd3
// @proves s-b97pxb
// @proves s-0m6mra
// @proves s-j84nl9
// @proves s-mo4ncx
/* {#ut-44reo9} */ test( "candidate pair indexing, scoring, uniqueness and bounds match the contract", () => {
  const vaPair = faCandidatePairs([
    {
      sPath: "specs/a.md", nLine: 1, sId: "s-a",
      sText: "Permit a complete upload.", asAnchor: [ "code:src/a.js" ]
    },
    {
      sPath: "specs/b.md", nLine: 1, sId: "s-b",
      sText: "Reject a complete upload.", asAnchor: [ "code:src/a.js" ]
    },
    {
      sPath: "specs/c.md", nLine: 1, sId: "s-c",
      sText: "Reject a complete upload.", asAnchor: [ "code:src/b.js" ]
    },
    {
      sPath: "specs/d.md", nLine: 1, sId: "s-d",
      sText: "Refuse blank metadata.", asAnchor: [ "code:src/a.js" ]
    }
  ]);
  assert.deepStrictEqual(
    vaPair.map(( aPair ) => [ aPair.aFirst.sId, aPair.aSecond.sId ]),
    [[ "s-a", "s-b" ]]
  );
  assert.deepStrictEqual( vaPair[ 0 ].asAnchor, [ "code:src/a.js" ] );
  assert.ok( vaPair[ 0 ].asSharedTerms.includes( "complete" ));

  expect( faCandidatePairs([
    { sPath: "specs/x.md", nLine: 1, sId: "s-x", sText: "accept blue uploads", asAnchor: [ "code:src/x.js" ] },
    { sPath: "specs/y.md", nLine: 1, sId: "s-y", sText: "reject blue uploads", asAnchor: [ "code:src/y.js" ] }
  ])).toEqual([]);
  expect( faCandidatePairs([
    { sPath: "specs/x.md", nLine: 1, sId: "s-x", sText: "accept blue uploads", asAnchor: [ "code:src/x.js" ] },
    { sPath: "specs/y.md", nLine: 1, sId: "s-y", sText: "reject green records", asAnchor: [ "code:src/x.js" ] }
  ])).toEqual([]);

  const vaMixedKindPairs = faCandidatePairs([
    {
      sType: "s", sPath: "specs/upload.md", nLine: 1, sId: "s-upload",
      sText: "Accept an empty upload request.", asAnchor: [ "code:src/upload.js" ]
    }, {
      sType: "m", sPath: "intent/upload.md", nLine: 1, sId: "m-upload",
      sText: "Accept an empty upload request.", asAnchor: [ "code:src/upload.js" ]
    }, {
      sType: "g", sPath: "guidance/upload.md", nLine: 1, sId: "g-upload",
      sText: "Reject an empty upload request.", asAnchor: [ "code:src/upload.js" ]
    }
  ]);
  expect( vaMixedKindPairs.map(( aPair ) => [
    aPair.aFirst.sType, aPair.aSecond.sType
  ]).map(( asType ) => asType.sort().join( ":" )).sort()).toEqual([
    "g:m", "g:s", "m:s"
  ]);

  const vaScored = faCandidatePairs([
    {
      sPath: "specs/a.md", nLine: 1, sId: "s-score-a",
      sText: "alpha shared", asAnchor: [ "code:src/a.js" ]
    }, {
      sPath: "specs/b.md", nLine: 1, sId: "s-score-b",
      sText: "beta shared", asAnchor: [ "code:src/a.js" ]
    }
  ]);
  const nWeightSquared = Math.log( 2 ) ** 2;
  const nUniqueSquared = Math.log( 3 ) ** 2;
  expect( vaScored ).toHaveLength( 1 );
  expect( vaScored[ 0 ].nScore ).toBeCloseTo(
    nWeightSquared / ( nWeightSquared + nUniqueSquared ), 12
  );
  expect( vaScored[ 0 ].nScore ).toBeGreaterThan( 0 );
  expect( vaScored[ 0 ].nScore ).toBeLessThanOrEqual( 1 );

  const vaAtFrequencyLimit = Array.from({ length: 64 }, ( _, n ) => ({
    sPath: `specs/limit-${n}.md`, nLine: 1, sId: `s-l${n}`,
    sText: "shared vocabulary", asAnchor: [ "code:src/shared.js" ]
  }));
  const vaAtLimitPairs = faCandidatePairs( vaAtFrequencyLimit );
  expect( vaAtLimitPairs.length ).toBeGreaterThan( 0 );
  expect( vaAtLimitPairs.length ).toBeLessThanOrEqual(
    vaAtFrequencyLimit.length * 8
  );

  const vaTooFrequent = Array.from({ length: 65 }, ( _, n ) => ({
    sPath: `specs/frequent-${n}.md`, nLine: 1, sId: `s-f${n}`,
    sText: "shared vocabulary", asAnchor: [ "code:src/shared.js" ]
  }));
  expect( faCandidatePairs( vaTooFrequent )).toEqual([]);

  const vaBounded = Array.from({ length: 20 }, ( _, n ) => ({
    sPath: `specs/bounded-${n}.md`, nLine: 1, sId: `s-b${n}`,
    sText: "related behavior", asAnchor: [ "code:src/shared.js" ]
  }));
  const vaBoundedPairs = faCandidatePairs( vaBounded );
  expect( vaBoundedPairs.length ).toBeLessThanOrEqual( vaBounded.length * 8 );
  expect( faCandidatePairs( vaBounded )).toEqual( vaBoundedPairs );
});

// @proves s-ogk3jb
/* {#ut-rw3dov} */ test( "shared handout timestamps live under the repository tmp directory", () => {
  fWriteTree({});
  assert.strictEqual(
    fsClaimStorePath( sDirRepo ),
    path.join( sDirRepo, "tmp", "concord-spec-conflict-claims.json" )
  );
  fs.mkdirSync( path.join( sDirFixture, ".git" ), { recursive: true });
  const fsExecFile = jest.spyOn( childProcess, "execFileSync" )
    .mockImplementation(() => { throw new Error( "not a Git worktree" ); });
  try{
    assert.strictEqual(
      fsClaimStorePath( sDirFixture ),
      path.join( sDirFixture, "tmp", "concord-spec-conflict-claims.json" )
    );
  }
  finally{
    fsExecFile.mockRestore();
  }
});

// @proves s-ogk3jb
/* {#ut-uzpoa9} */ test( "worktrees share the repository's tmp handout queue", () => {
  fWriteTree({});
  fs.mkdirSync( path.join( sDirFixture, ".git" ), { recursive: true });
  const fsExecFile = jest.spyOn( childProcess, "execFileSync" )
    .mockReturnValue( path.join( sDirRepo, ".git" ));
  try{
    assert.strictEqual(
      fsClaimStorePath( sDirFixture ),
      path.join( sDirRepo, "tmp", "concord-spec-conflict-claims.json" )
    );
  }
  finally{
    fsExecFile.mockRestore();
  }
});

// @proves s-oacf60
/* {#ut-z0c9fb} */ test( "human conflict instructions describe the reviewer obligations", () => {
  const sReport = fsReportHuman( [], 0 );
  assert.match( sReport, /examine each pair in depth/i );
  assert.match( sReport, /compare its scope, conditions, and required outcomes/i );
  assert.match( sReport, /raise any likely conflict with the human operator/i );
  assert.match( sReport,
    /mark a candidate incorrect only after establishing that it is not a conflict/i
  );
});

// @proves s-32qvc5
/* {#ut-hashid} */ test( "conflict identity excludes claim types and uses only sorted ids and texts", () => {
  const aPair = {
    aFirst: { sType: "m", sId: "m-shared", sText: "same claim" },
    aSecond: { sType: "g", sId: "g-other", sText: "other claim" },
    asAnchor: [ "code:src/service.js" ], asSharedTerms: [ "claim" ], nScore: 1
  };
  const aRetypedPair = {
    ...aPair,
    aFirst: { ...aPair.aFirst, sType: "s" },
    aSecond: { ...aPair.aSecond, sType: "s" }
  };
  const sExpected = "conflict-" + crypto.createHash( "sha256" )
    .update( JSON.stringify([ [ "g-other", "other claim" ], [ "m-shared", "same claim" ] ]) )
    .digest( "hex" ).slice( 0, 16 );
  assert.strictEqual( fsConflictId( aPair ), sExpected );
  assert.strictEqual( fsConflictId( aRetypedPair ), sExpected );
});

const fWriteTree = ({ vaClaim = [], vaOther = [], bCode = true, bTests = true } = {}) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.mkdirSync( sDirFixture, { recursive: true });
  fs.mkdirSync( path.join( sDirFixture, "intent" ), { recursive: true });
  fs.mkdirSync( path.join( sDirFixture, "guidance" ), { recursive: true });
  fWrite( "concord.json", JSON.stringify({
    name: "Conflict fixture",
    spec_directories: [ "specs" ],
    intent_directories: [ "intent" ],
    guidance_directories: [ "guidance" ],
    suites: [ { name: "root", directories: [ "test" ]}],
    languages: [ "javascript" ],
    read_directories: [ "src" ],
    ignored_directories: [],
    record_file: "test/record.jsonl"
  }) + "\n" );
  const vaSpec = vaClaim.concat( vaOther );
  fWrite( "specs/claims.md", "# Claims\n\n"
    + vaSpec.map(({ sId, sText }) => `* {#${sId}} ${sText}`).join( "\n" ) + "\n" );
  if( bCode ){
    const vaImpl = vaClaim.filter(( aClaim ) => aClaim.bImpl );
    if( vaImpl.length ){
      fWrite( "src/service.js", vaImpl.map(( aClaim ) => (
        `// @implements ${aClaim.sId}@${fHash( aClaim.sText )}`
      )).join( "\n" ) + "\nmodule.exports = {};\n" );
    }
  }
  if( bTests ){
    const maUnit = new Map();
    vaClaim.filter(( aClaim ) => aClaim.sUnit ).forEach(( aClaim ) => {
      maUnit.set( aClaim.sUnit, ( maUnit.get( aClaim.sUnit ) || [] ).concat([ aClaim ]));
    });
    maUnit.forEach(( vaForUnit, sUnit ) => {
      const sPath = `test/${sUnit}.test.js`;
      fWrite( sPath, vaForUnit.map(( aClaim ) => (
        `// @proves ${aClaim.sId}@${fHash( aClaim.sText )}`
      )).join( "\n" ) + `\ntest("${sUnit}", () => {});\n` );
    });
  }
};

// @proves s-wroxli
/* {#ut-unk6hz} */ test( "find-conflicts rejects invalid project settings before analyzing claims", () => {
  fWriteTree({ vaClaim: faClaims() });
  fWrite( "concord.json", "{ malformed\n" );
  const aRun = faRun();
  assert.strictEqual( aRun.nExit, 2 );
  assert.match( aRun.sErr, /concord\.json is not one JSON object/ );
  assert.strictEqual( aRun.sOut, "" );
});
