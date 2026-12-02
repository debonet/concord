"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const childProcess = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { promisify } = require( "util" );
const execFile = promisify( require( "child_process" ).execFile );
const { fsHashForText } = require( "../scripts/spec-map.js" );
const {
  fzMain, faCandidatePairs, faMergeCandidates, fvsToken,
  fsClaimStorePath, faReadReview
} = require( "../scripts/find-conflicts.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join( sDirRepo, "tmp", "spec-conflicts-" + process.pid );

const fWrite = ( sPathRel, sText ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

const fHash = ( sText ) => fsHashForText( sText.replace( /\s+/g, " " ).trim());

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
    suites: [ { name: "root", directories: [ "test" ]} ],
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

const faRun = ( vsArg = [] ) => {
  let sOut = "", sErr = "";
  const nExit = fzMain(
    vsArg, sDirFixture,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
  );
  return { nExit, sOut, sErr };
};
const faRunMaster = ( vsArg = [] ) => {
  const aRun = require( "child_process" ).spawnSync(
    process.execPath,
    [ path.join( sDirRepo, "bin", "concord" ), "find-conflicts", ...vsArg ],
    { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return { nExit: aRun.status, sOut: aRun.stdout, sErr: aRun.stderr };
};
const faJson = ( aRun ) => JSON.parse( aRun.sOut );
const faClaims = () => [
  { sId: "s-aaa001", sText: "The service accepts an empty upload request.", sUnit: "same", bImpl: true },
  { sId: "s-bbb001", sText: "The service rejects an empty upload request.", sUnit: "same", bImpl: true },
  { sId: "s-ccc001", sText: "A separate component accepts an empty upload request.", sUnit: "other", bImpl: false },
  { sId: "s-ddd001", sText: "The service accepts an empty upload request without a body.", bImpl: false }
];

// @proves s-ogk3jb@8fa2e26
/* {#t-rw3dov} */ test( "shared handout timestamps live under the repository tmp directory", () => {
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

// @proves s-c6h4x1@cb8325c
/* {#t-a5s88h} */ test( "claim queue lock contention waits and then completes the count", () => {
  fWriteTree({});
  let bContended = false;
  const fMkdirOriginal = fs.mkdirSync;
  const fsMkdir = jest.spyOn( fs, "mkdirSync" ).mockImplementation(function(
    sPath, ...vaArg
  ){
    if( String( sPath ).endsWith( "concord-spec-conflict-claims.json.lock" )
      && !bContended
    ){
      bContended = true;
      const xError = new Error( "lock already exists" );
      xError.code = "EEXIST";
      throw xError;
    }
    return fMkdirOriginal.call( this, sPath, ...vaArg );
  });
  try{
    const aCount = faRun([ "--count" ]);
    assert.strictEqual( aCount.nExit, 0, aCount.sErr );
    assert.strictEqual( aCount.sOut, "0\n" );
    assert.strictEqual( bContended, true );
  }
  finally{
    fsMkdir.mockRestore();
  }
});

// @proves s-4ourqh@0f7f2f4
/* {#t-jkvy9n} */ test( "superseded motives remain historical but leave active conflict candidates", () => {
  fWriteTree({ bCode: false, bTests: false });
  const sOld = "The service accepts blue uploads.";
  const sCurrent = "The service rejects blue uploads.";
  const sOldSpec = "The service accepts blue uploads.";
  const sNewSpec = "The service rejects blue uploads.";
  fWrite( "intent/motives.md", [
    `* {#m-aaaaaa superseded-by=m-bbbbbb} ${sOld}`,
    `* {#m-bbbbbb} ${sCurrent}`,
    ""
  ].join( "\n" ));
  fWrite( "specs/current.md", [
    "# Current behavior", "", "Statement ids: complete", "", "## API", "",
    `* {#s-aaa001 <m-aaaaaa@${fHash( sOld )}} ${sOldSpec}`,
    `* {#s-bbb001 <m-bbbbbb@${fHash( sCurrent )}} ${sNewSpec}`,
    ""
  ].join( "\n" ));
  fWrite( "src/service.js", [
    `// @implements s-aaa001@${fHash( sOldSpec )}`,
    `// @implements s-bbb001@${fHash( sNewSpec )}`,
    "module.exports = {};", ""
  ].join( "\n" ));
  const aRun = faRun();
  assert.strictEqual( aRun.nExit, 0, aRun.sErr );
  const vaPair = faReadReview( sDirFixture ).aReview.conflicts;
  assert.ok( vaPair.every(( aPair ) => (
    aPair.first.claim_id !== "m-aaaaaa" && aPair.second.claim_id !== "m-aaaaaa"
  )));
  assert.ok( vaPair.every(( aPair ) => (
    aPair.first.claim_id !== "s-aaa001" && aPair.second.claim_id !== "s-aaa001"
  )));
  assert.ok( vaPair.some(( aPair ) => (
    aPair.first.claim_id === "m-bbbbbb" || aPair.second.claim_id === "m-bbbbbb"
  )));
});

// @proves s-1o8t4f@8aa8457
// @proves s-l1ejuq@1deedca
// @proves s-mdie6i@36eaf6e
// @proves s-q61vzh@fe0e1ba
// @proves s-run5j3@cf92ada
// @proves s-vf9dot@ceef407
// @proves s-432gno@de4d68a
// @proves s-of7uc3@d1614af
// @proves s-490dus@bed4927
// @proves s-9zm2bs@bb16fa3
// @proves s-jizeit@d73f506
// @proves s-32qvc5@b756ab8
// @proves s-j84nl9@3646653
/* {#t-scat3g} */ test( "spec-conflicts only compares s claims sharing a code or test anchor", () => {
  fWriteTree({ vaClaim: faClaims(), vaOther: [
    { sId: "g-eee001", sText: "The service accepts an empty upload request." },
    { sId: "d-fff001", sText: "The service rejects an empty upload request." }
  ]});
  fWrite( "intent/claims.md", "* {#m-e1e001} The service accepts a complete upload.\n" );
  fWrite( "guidance/claims.md", "* {#g-e2e002} The service rejects an empty upload.\n" );
  const aHuman = faRun([ "--human" ]);
  assert.strictEqual( aHuman.nExit, 0, aHuman.sErr );
  assert.match( aHuman.sOut, /Claims considered: 7;/ );
  const aRun = faRun();
  assert.strictEqual( aRun.nExit, 0, aRun.sErr );
  const nReport = Number( aRun.sOut.trim());
  const aStored = faReadReview( sDirFixture ).aReview.conflicts;
  const aPair = aStored.find(( aItem ) => (
    [ aItem.first.statement_id, aItem.second.statement_id ].includes( "s-aaa001" )
    && [ aItem.first.statement_id, aItem.second.statement_id ].includes( "s-bbb001" )
  ));
  assert.ok( aPair );
  assert.ok( nReport > 0 );
  assert.strictEqual( nReport, Number( faRun([ "--count" ]).sOut.trim()));
  assert.deepStrictEqual( aPair.shared_anchors.implementation_files, [ "src/service.js" ] );
  assert.deepStrictEqual( aPair.shared_anchors.test_units, [ { path: "test/same.test.js", line: 3 } ] );
  assert.match( aPair.possible_issue, /share implementation or test anchors/i );
  assert.ok( aPair.shared_terms.length > 0 );
  expect( aPair ).toEqual( expect.objectContaining({
    id: expect.stringMatching( /^conflict-[0-9a-f]{16}$/ ),
    status: "new",
    score: expect.any( Number ),
    first: expect.objectContaining({
      claim_type: "s", statement_id: expect.any( String ),
      path: "specs/claims.md", line: expect.any( Number ), text: expect.any( String )
    }),
    second: expect.objectContaining({
      claim_type: "s", statement_id: expect.any( String ),
      path: "specs/claims.md", line: expect.any( Number ), text: expect.any( String )
    })
  }));
  const vaIdentity = [
    [ "s-aaa001", "The service accepts an empty upload request." ],
    [ "s-bbb001", "The service rejects an empty upload request." ]
  ];
  const sExpectedId = "conflict-" + crypto.createHash( "sha256" )
    .update( JSON.stringify( vaIdentity ) ).digest( "hex" ).slice( 0, 16 );
  assert.strictEqual( aPair.id, sExpectedId );
  const aAgain = faRun();
  assert.strictEqual( aAgain.sOut, aRun.sOut );
  assert.deepStrictEqual(
    faReadReview( sDirFixture ).aReview.conflicts.map(( aItem ) => aItem.id ),
    aStored.map(( aItem ) => aItem.id )
  );
  expect( aStored.some(( aItem ) => [
    aItem.first.statement_id, aItem.second.statement_id
  ].includes( "s-ddd001" ))).toBe( false );
  assert.strictEqual( aRun.sOut, nReport + "\n" );
  assert.ok( !aRun.sOut.includes( "s-aaa001" ));
  assert.ok( !aRun.sOut.includes( "src/service.js" ));
});

// @proves s-iib1an@f2c34dd
// @proves s-x8rqkl@cfb11c0
// @proves s-jd1hx6@ff5337c
// @proves s-q61vzh@fe0e1ba
// @proves s-run5j3@cf92ada
// @proves s-432gno@de4d68a
/* {#t-042u4c} */ test( "find-conflicts indexes specification, motive and guidance claims by shared artifact anchors", () => {
  fWriteTree({ bCode: false, bTests: false });
  const aConfig = JSON.parse( fs.readFileSync(
    path.join( sDirFixture, "concord.json" ), "utf8"
  ));
  aConfig.read_directories.push( "test" );
  fWrite( "concord.json", JSON.stringify( aConfig ) + "\n" );
  const sMotive = "The service accepts an empty upload request.";
  const sSpecification = "The service accepts an empty upload request.";
  const sGuidance = "Keep the service's empty upload request behavior.";
  const sOtherGuidance = "Change the service's empty upload request behavior.";
  const sMotiveHash = fHash( sMotive );
  const sSpecHash = fHash( sSpecification );
  const sGuidanceHash = fHash( sGuidance );
  const sOtherGuidanceHash = fHash( sOtherGuidance );
  fWrite( "intent/claims.md", `# Intent\n\n* {#m-mmm001} ${sMotive}\n` );
  fWrite( "specs/claims.md", [
    "# Claims", "", "Statement ids: complete", "", "## API", "",
    `* {#s-aaa001 <m-mmm001@${sMotiveHash}} ${sSpecification}`, ""
  ].join( "\n" ));
  fWrite( "guidance/claims.md", [
    "# Guidance", "", `* {#g-ggg001 for=fixer} ${sGuidance}`,
    `* {#g-hhh002 for=fixer} ${sOtherGuidance}`, ""
  ].join( "\n" ));
  fWrite( "src/service.js", [
    `// @implements s-aaa001@${sSpecHash}`,
    `// @follows g-ggg001@${sGuidanceHash}`,
    "module.exports = {};", ""
  ].join( "\n" ));
  fWrite( "test/service.test.js", [
    "// @spec specs/claims.md",
    `// @proves s-aaa001@${sSpecHash}`,
    "test( \"accepts an empty upload request\", () => {",
    `  // @follows g-ggg001@${sGuidanceHash}`,
    "} );",
    "test( \"changes an empty upload request\", () => {",
    `  // @follows g-hhh002@${sOtherGuidanceHash}`,
    "} );", ""
  ].join( "\n" ));
  fWrite( "specs/claims.md", fs.readFileSync(
    path.join( sDirFixture, "specs", "claims.md" ), "utf8"
  ) + "* {#p-ppp001 >specs/claims.md} A pointer is not a claim.\n"
    + "Unmarked prose is not a claim either.\n" );

  const aRun = faRun();
  assert.strictEqual( aRun.nExit, 0, aRun.sErr );
  const vaPair = faReadReview( sDirFixture ).aReview.conflicts;
  const fHasTypes = ( sA, sB ) => vaPair.some(( aPair ) => (
    new Set([ aPair.first.claim_type, aPair.second.claim_type ]).has( sA )
    && new Set([ aPair.first.claim_type, aPair.second.claim_type ]).has( sB )
  ));
  assert.ok( fHasTypes( "s", "m" ));
  assert.ok( fHasTypes( "s", "g" ));
  assert.ok( fHasTypes( "g", "m" ));
  assert.strictEqual( vaPair.some(( aPair ) => (
    aPair.first.claim_type === "g" && aPair.second.claim_type === "g"
  )), false, "guidance anchors inside test units must not expand to sibling units" );
  expect( vaPair.some(( aPair ) => [
    aPair.first.claim_type, aPair.second.claim_type
  ].some(( sType ) => sType === "d" ))).toBe( false );
  expect( vaPair.some(( aPair ) => [
    aPair.first.statement_id, aPair.second.statement_id
  ].includes( "p-ppp001" ))).toBe( false );
});

// @proves s-32qvc5@b756ab8
/* {#t-hashid} */ test( "conflict identity excludes claim types and uses only sorted ids and texts", () => {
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
  assert.strictEqual( faMergeCandidates({ version: 1, conflicts: [] }, [ aPair ])
    .aUpdated.conflicts[ 0 ].id, sExpected );
  assert.strictEqual( faMergeCandidates({ version: 1, conflicts: [] }, [ aRetypedPair ])
    .aUpdated.conflicts[ 0 ].id, sExpected );
});

// @proves s-6j3n2p@deb46d2
// @proves s-a7d2ke@9dbc467
// @proves s-x5iowz@596734d
// @proves s-j84nl9@3646653
/* {#t-dkeoca} */ test( "claims with shared terms but no common code or test anchor do not pair", () => {
  fWriteTree({ vaClaim: [
    { sId: "s-aaa001", sText: "The service accepts an empty upload request.", sUnit: "one" },
    { sId: "s-bbb001", sText: "The service rejects an empty upload request.", sUnit: "two" }
  ], bCode: false });
  fWrite( "specs/claims.md", fs.readFileSync(
    path.join( sDirFixture, "specs", "claims.md" ), "utf8"
  ) + "* {#p-ppp001 >specs/missing.md} A missing target exercises path lookup.\n" );
  const aReport = faRun();
  assert.strictEqual( aReport.sOut, "0\n" );
  assert.strictEqual( Number( faRun([ "--count" ]).sOut.trim()), 0 );
  assert.match(
    faRun([ "--human" ]).sOut,
    /No new or open conflict candidates found\./
  );

  const vaCommonAnchorNoTerms = [
    { sPath: "specs/a.md", nLine: 1, sId: "s-a", sText: "Permit a complete upload.", asAnchor: [ "code:src/a.js" ] },
    { sPath: "specs/b.md", nLine: 1, sId: "s-b", sText: "Reject empty content metadata.", asAnchor: [ "code:src/a.js" ] }
  ];
  expect( faCandidatePairs( vaCommonAnchorNoTerms )).toEqual([]);
  expect( faCandidatePairs( vaCommonAnchorNoTerms.concat([
    { sPath: "specs/c.md", nLine: 1, sId: "s-c", sText: "Permit a complete upload.", asAnchor: [ "code:src/b.js" ] }
  ])).map(( aPair ) => [ aPair.aFirst.sId, aPair.aSecond.sId ])).toEqual([]);
});

// @proves s-wroxli@a1038eb
/* {#t-unk6hz} */ test( "find-conflicts rejects invalid project settings before analyzing claims", () => {
  fWriteTree({ vaClaim: faClaims() });
  fWrite( "concord.json", "{ malformed\n" );
  const aRun = faRun();
  assert.strictEqual( aRun.nExit, 2 );
  assert.match( aRun.sErr, /concord\.json is not one JSON object/ );
  assert.strictEqual( aRun.sOut, "" );
});

// @proves s-a5663z@b17746a
// @proves s-k28ggu@edbcbce
// @proves s-490dus@bed4927
// @proves s-oacf60@4479a31
// @proves s-jizeit@d73f506
// @proves s-y6b91m@5d7f2ee
// @proves s-6j3n2p@deb46d2
// @proves s-a7d2ke@9dbc467
// @proves s-vf9dot@ceef407
// @proves s-432gno@de4d68a
// @proves s-xrmdr0@df4c1f4
// @proves s-4we0bz@682a97c
// @proves s-0e4cgz@1fe3e66
/* {#t-3lkcz8} */ test( "find-conflicts prints only a count by default and details in human mode", () => {
  fWriteTree({ vaClaim: faClaims().concat([{
    sId: "s-eee001",
    sText: "The service accepts an empty upload request when its body is empty.",
    sUnit: "same", bImpl: true
  }]) });
  const aDefault = faRunMaster();
  assert.strictEqual( aDefault.nExit, 0 );
  const nCount = Number( aDefault.sOut.trim());
  assert.ok( nCount > 0 );
  assert.strictEqual( aDefault.sOut, nCount + "\n" );
  assert.strictEqual( nCount, Number( faRunMaster([ "--count" ]).sOut.trim()));
  assert.ok( !aDefault.sOut.includes( "conflict-" ));
  assert.ok( !aDefault.sOut.includes( "s-aaa001" ));
  assert.strictEqual( faRunMaster([ "--limit", "1" ]).nExit, 2 );
  const aHuman = faRunMaster([ "--human" ]);
  assert.strictEqual( aHuman.nExit, 0 );
  assert.match( aHuman.sOut, /claims considered: 5; anchored: 4/i );
  assert.ok( aHuman.sOut.includes( "Shared implementation files: src/service.js" ));
  assert.ok( aHuman.sOut.includes( "Shared test units: test/same.test.js:" ), aHuman.sOut );
  assert.ok( aHuman.sOut.includes( "specs/claims.md:" ));
  assert.ok( aHuman.sOut.includes(
    "[s-aaa001] The service accepts an empty upload request."
  ));
  assert.ok( aHuman.sOut.includes(
    "[s-bbb001] The service rejects an empty upload request."
  ));
  assert.ok( /compare scope and conditions/i.test( aHuman.sOut ));
  assert.ok( /mark a candidate incorrect only after establishing that it is not a conflict/i.test( aHuman.sOut ));
  assert.ok( /score ranks shared wording and does not establish a contradiction/i.test( aHuman.sOut ));
  const vaHumanIds = Array.from(
    aHuman.sOut.matchAll( /^Candidate \d+: (conflict-[0-9a-f]{16})/gm ),
    ( aMatch ) => aMatch[ 1 ]
  );
  expect( vaHumanIds ).toEqual(
    faReadReview( sDirFixture ).aReview.conflicts.map(( aItem ) => aItem.id )
  );
  assert.match( aHuman.sOut,
    new RegExp( `candidates: ${vaHumanIds.length}; reported: ${vaHumanIds.length}\\.` )
  );
  const vaHumanRecords = faReadReview( sDirFixture ).aReview.conflicts;
  vaHumanRecords.forEach(( aRecord ) => {
    assert.ok( aRecord.score >= 0 && aRecord.score <= 1 );
    assert.ok(aHuman.sOut.includes(
      `${aRecord.id} [new] (score ${aRecord.score.toFixed( 3 )})`
    ));
  });
  const aLimited = faRunMaster([ "--human", "--limit", "1" ]);
  assert.strictEqual( aLimited.nExit, 0 );
  expect( aLimited.sOut.match( /^Candidate \d+:/gm )).toHaveLength( 1 );
  assert.match( aLimited.sOut,
    new RegExp( `candidates: ${vaHumanIds.length}; reported: 1\\.` )
  );
  fs.unlinkSync( path.join( sDirFixture, "specs", "claims.md" ));
  assert.strictEqual( Number( faRunMaster([ "--count" ]).sOut.trim()), nCount );
});

// @proves s-auhz9l@5187048
// @proves s-32qvc5@b756ab8
// @proves s-37a70o@fd48021
// @proves s-o7y7jj@8aa8ddb
// @proves s-3qdzw2@23e83f2
// @proves s-5holqh@246e2d5
// @proves s-5mgaed@94f4323
// @proves s-o3lq0h@8b8de27
/* {#t-mu1aqy} */ test( "limits and review history retain open items but suppress stale new items", () => {
  fWriteTree({ vaClaim: faClaims() });
  faRun();
  const aTarget = faReadReview( sDirFixture ).aReview.conflicts.find(( aItem ) => (
    aItem.status === "new"
    && [ aItem.first.statement_id, aItem.second.statement_id ].includes( "s-aaa001" )
    && [ aItem.first.statement_id, aItem.second.statement_id ].includes( "s-bbb001" )
  ));
  assert.strictEqual( faRun([ "--mark", aTarget.id, "incorrect" ]).nExit, 0 );
  const sExtraText = "The service receives an empty upload request header.";
  const sExtraHash = fHash( sExtraText );
  fWrite( "specs/claims.md", fs.readFileSync(
    path.join( sDirFixture, "specs", "claims.md" ), "utf8"
  ) + `* {#s-eee001} ${sExtraText}\n` );
  fWrite( "src/service.js", fs.readFileSync(
    path.join( sDirFixture, "src", "service.js" ), "utf8"
  ).replace( "module.exports", `// @implements s-eee001@${sExtraHash}\nmodule.exports` ));
  fWrite( "test/same.test.js", fs.readFileSync(
    path.join( sDirFixture, "test", "same.test.js" ), "utf8"
  ).replace( /(?=test\()/, `// @proves s-eee001@${sExtraHash}\n` ));
  assert.strictEqual( Number( faRun().sOut.trim()), Number( faRun([ "--count" ]).sOut.trim()));
  const aRefreshed = faReadReview( sDirFixture ).aReview.conflicts.find(( aItem ) => aItem.id === aTarget.id );
  assert.strictEqual( aRefreshed.status, "incorrect" );
  assert.notStrictEqual( aRefreshed.score, aTarget.score );
  assert.strictEqual( faRun([ "--mark", aTarget.id, "open" ]).nExit, 0 );
  assert.strictEqual( faReadReview( sDirFixture ).aReview.conflicts.find(( aItem ) => aItem.id === aTarget.id ).status, "open" );
  assert.strictEqual( faRun([ "--mark", aTarget.id, "resolved" ]).nExit, 0 );
  assert.ok( !faReadReview( sDirFixture ).aReview.conflicts.some(( aItem ) => aItem.id === aTarget.id && [ "new", "open" ].includes( aItem.status )));

  const sReviewPath = path.join( sDirFixture, "spec-conflicts.json" );
  const aReview = JSON.parse( fs.readFileSync( sReviewPath, "utf8" ));
  aReview.conflicts.push({ ...aTarget, id: "conflict-0000000000000001", status: "new" });
  aReview.conflicts.push({ ...aTarget, id: "conflict-0000000000000002", status: "open" });
  fs.writeFileSync( sReviewPath, JSON.stringify( aReview ));
  const aHistory = faRun([ "--human", "--limit", "1" ]);
  assert.match( aHistory.sOut, /Candidate 1:/ );
  assert.ok( aHistory.sOut.includes( "conflict-0000000000000002" ));
  [ [ "--limit" ], [ "--limit", "0" ], [ "--limit", "1001" ], [ "--unknown" ] ]
    .forEach(( vsArg ) => assert.strictEqual( faRun( vsArg ).nExit, 2 ));
  const aReviewForLimits = JSON.parse( fs.readFileSync( sReviewPath, "utf8" ));
  aReviewForLimits.conflicts = Array.from({ length: 101 }, ( _v, n ) => ({
    ...aTarget,
    id: `conflict-${String( n ).padStart( 16, "0" )}`,
    status: "open"
  }));
  fs.writeFileSync( sReviewPath, JSON.stringify( aReviewForLimits ));
  const aDefaultLimit = faRun([ "--human" ]);
  assert.strictEqual( aDefaultLimit.nExit, 0 );
  assert.strictEqual( ( aDefaultLimit.sOut.match( /^Candidate \d+:/gm ) || [] ).length, 100 );
  assert.match( aDefaultLimit.sOut, /reported: 100\./ );
  const aMaximumLimit = faRun([ "--human", "--limit", "1000" ]);
  assert.strictEqual( aMaximumLimit.nExit, 0 );
  const nMaximumReported = Number( aMaximumLimit.sOut.match( /reported: (\d+)\./ )[ 1 ]);
  assert.ok( nMaximumReported > 100 );
  assert.strictEqual( ( aMaximumLimit.sOut.match( /^Candidate \d+:/gm ) || [] ).length, nMaximumReported );
  assert.strictEqual( faRun([ "--count", "--since", "2h" ]).nExit, 0 );
  assert.strictEqual( faRun([ "--count", "--since", "999999999999d" ]).nExit, 2 );
});

// @proves s-o3lq0h@8b8de27
/* {#t-wykgy4} */ test( "candidate refresh caps new records and retains older reviewed history", () => {
  const faPair = ( n ) => ({
    aFirst: {
      sId: `s-first-${n}`, sText: `first claim ${n}`,
      sPath: "specs/claims.md", nLine: n + 1
    },
    aSecond: {
      sId: `s-second-${n}`, sText: `second claim ${n}`,
      sPath: "specs/claims.md", nLine: n + 2000
    },
    nScore: 1001 - n,
    asSharedTerms: [ "claim" ],
    asAnchor: [ "code:src/service.js" ]
  });
  const aCurrent = faPair( 0 );
  const aHistory = faPair( 2000 );
  const aSeeded = faMergeCandidates(
    { version: 1, conflicts: [] }, [ aCurrent, aHistory ]
  ).aUpdated;
  const aCurrentId = aSeeded.conflicts.find(( aRecord ) => (
    aRecord.first.statement_id === aCurrent.aFirst.sId
  ));
  const aHistoryId = aSeeded.conflicts.find(( aRecord ) => (
    aRecord.first.statement_id === aHistory.aFirst.sId
  ));
  aCurrentId.status = "open";
  aCurrentId.last_reviewed_at = "2026-11-01T00:00:00.000Z";
  aHistoryId.status = "resolved";
  const vaDetected = Array.from({ length: 1001 }, ( _, n ) => faPair( n ));
  const aRefreshed = faMergeCandidates(
    aSeeded, vaDetected
  );
  assert.strictEqual( aRefreshed.nDetected, 1000 );
  assert.strictEqual( aRefreshed.aUpdated.conflicts.length, 1001 );
  const aCurrentAfter = aRefreshed.aUpdated.conflicts.find(( aRecord ) => (
    aRecord.id === aCurrentId.id
  ));
  assert.strictEqual( aCurrentAfter.status, "open" );
  assert.strictEqual(
    aCurrentAfter.last_reviewed_at, "2026-11-01T00:00:00.000Z"
  );
  assert.strictEqual(aRefreshed.aUpdated.conflicts.find(( aRecord ) => (
    aRecord.id === aHistoryId.id
  )).status, "resolved" );
  assert.ok( !aRefreshed.aUpdated.conflicts.some(( aRecord ) => (
    aRecord.first.statement_id === "s-first-1000"
  )));
  assert.ok( aRefreshed.vaReport.some(( aRecord ) => aRecord.id === aCurrentId.id ));
  assert.ok( !aRefreshed.vaReport.some(( aRecord ) => aRecord.id === aHistoryId.id ));
});

// @proves s-szig7f@a0fba79
// @proves s-w1y11l@a8a530c
// @proves s-tiu5mc@5061d9b
// @proves s-w3u13c@1f1013b
// @proves s-adm6xl@3131120
// @proves s-8utq9p@2aa3077
// @proves s-nz8p2n@bcf0bd3
// @proves s-e0aj7e@393ccd5
// @proves s-namloz@75976c7
// @proves s-s1tiy9@c8cf9e3
// @proves s-7kf4xq@3f2e32f
// @proves s-hp3m8v@bfec02c
// @proves s-k4z0bs@aa030fb
// @proves s-6zq3hc@b978d3c
// @proves s-v7ca4r@403c0f3
// @proves s-9tz7a2@99d9da5
// @proves s-c6h4x1@cb8325c
// @proves s-4phc2k@abbaaf8
// @proves s-vh5m1r@2739781
// @proves s-j5m8r0@d0d3d6c
// @proves s-uw4f3x@b5190fe
// @proves s-ogk3jb@8fa2e26
// @proves s-9a4t7g@7ad74c8
// @proves s-hr7p9x@ac3b457
// @proves s-49pthq@660fcd0
// @proves s-mwj2lx@8ec1364
// @proves s-1oc3uc@2ccf138
// @proves s-u5605f@d947cd4
// @proves s-l6tk8o@84909c8
// @proves s-ij58ip@35a9fa8
// @proves s-xno68n@59c8bd6
// @proves s-58tw54@9aab637
/* {#t-1pueon} */ test( "nextreview timestamps unique handouts and nextopen returns stored open items", async () => {
  fWriteTree({ vaClaim: faClaims() });
  const nInitial = Number( faRun().sOut.trim());
  const vaInitial = faReadReview( sDirFixture ).aReview.conflicts.filter(( aItem ) => aItem.status === "new" );
  assert.ok( vaInitial.length > 0 );
  const sReviewPath = path.join( sDirFixture, "spec-conflicts.json" );
  const aReviewBeforeClaims = JSON.parse( fs.readFileSync( sReviewPath, "utf8" ));
  aReviewBeforeClaims.conflicts.push({ ...vaInitial[ 0 ], id: "conflict-0000000000000003", status: "new" });
  fs.writeFileSync( sReviewPath, JSON.stringify( aReviewBeforeClaims ));
  const cInitial = Number( faRun([ "--count" ]).sOut.trim());
  assert.strictEqual( cInitial, nInitial + 1 );
  const sConfig = fs.readFileSync( path.join( sDirFixture, "concord.json" ), "utf8" );

  fs.unlinkSync( path.join( sDirFixture, "concord.json" ));
  const sModule = path.join( sDirRepo, "scripts", "find-conflicts.js" );
  const sClaimScript = `const { fzMain } = require(${JSON.stringify( sModule )}); fzMain(["--nextreview"], process.cwd(), process.stdout.write.bind(process.stdout), process.stderr.write.bind(process.stderr));`;
  const [ aClaimOne, aClaimTwo ] = await Promise.all([
    execFile( process.execPath, [ "-e", sClaimScript ], { cwd: sDirFixture }),
    execFile( process.execPath, [ "-e", sClaimScript ], { cwd: sDirFixture })
  ]);
  const [ aNextReview, aSecondClaim ] = [ aClaimOne, aClaimTwo ].map(( aClaim ) => JSON.parse( aClaim.stdout ));
  assert.ok([ vaInitial[ 0 ].id, "conflict-0000000000000003" ].includes( aNextReview.candidate.id ));
  assert.strictEqual( aNextReview.candidate.status, "new" );
  assert.ok( aNextReview.handed_out_at );
  assert.ok( Number.isInteger( aNextReview.remaining_count ));
  assert.ok([ 0, 1 ].includes( aNextReview.remaining_count ));
  assert.ok([ 0, 1 ].includes( aSecondClaim.remaining_count ));
  assert.strictEqual( aNextReview.remaining_count + aSecondClaim.remaining_count, 1 );
  assert.strictEqual( aNextReview.next_command, null );
  [ aNextReview, aSecondClaim ].forEach(( aResponse ) => {
    assert.match( aResponse.instructions, aResponse.remaining_count > 0
      ? /there are likely additional conflicts to review; launch another conflict-reviewer/i
      : /no additional candidates eligible right now/i );
  });
  assert.ok( aNextReview.review_dispatch );
  assert.strictEqual( aNextReview.review_dispatch.agent, "conflict-reviewer" );
  assert.strictEqual( aNextReview.review_dispatch.required, true );
  assert.strictEqual( aNextReview.review_dispatch.count_command, "concord find-conflicts --count" );
  assert.strictEqual( aNextReview.review_dispatch.reviewer_start_command, "concord find-conflicts --nextreview" );
  assert.strictEqual( aNextReview.review_dispatch.remaining_count_field, "remaining_count" );
  assert.deepStrictEqual( aNextReview.review_dispatch.worker_report, [
    "candidate_id", "verdict", "remaining_count", "reason", "evidence",
    "recommended_next_step"
  ]);
  assert.match( aNextReview.review_dispatch.instructions, /never inspect or edit spec-conflicts\.json manually/i );
  assert.match( aNextReview.instructions, /candidate was handed out to you/i );
  assert.notStrictEqual( aSecondClaim.candidate.id, aNextReview.candidate.id );
  assert.strictEqual( Number( faRun([ "--count" ]).sOut.trim()), cInitial - 2 );
  assert.strictEqual( Number( faRun([ "--count" ]).sOut.trim()), 0 );
  const aEmpty = faJson( faRun([ "--nextreview" ]));
  assert.strictEqual( aEmpty.candidate, null );
  assert.strictEqual( aEmpty.remaining_count, 0 );
  assert.strictEqual( aEmpty.next_command, null );
  assert.match( aEmpty.instructions, /no additional conflicts to review at this time/i );
  const aHandouts = JSON.parse( fs.readFileSync( fsClaimStorePath( sDirFixture ), "utf8" ));
  assert.match( aHandouts[ aNextReview.candidate.id ], /^\d{4}-\d\d-\d\dT/ );

  assert.strictEqual( faRun([ "--mark", aNextReview.candidate.id, "open" ]).nExit, 0 );
  assert.strictEqual( Number( faRun([ "--count" ]).sOut.trim()), 0 );
  assert.strictEqual( Number( faRun([ "--count", "--since", "0" ]).sOut.trim()), 1 );
  const aRetried = faJson( faRun([ "--nextreview", "--since", "0" ]));
  assert.strictEqual( aRetried.candidate.id, aSecondClaim.candidate.id );
  assert.strictEqual( faRun([ "--mark", aRetried.candidate.id, "resolved" ]).nExit, 0 );
  let aReview = JSON.parse( fs.readFileSync( sReviewPath, "utf8" ));
  const aReviewedTarget = aReview.conflicts.find(( aItem ) => aItem.id === aNextReview.candidate.id );
  assert.match( aReviewedTarget.last_reviewed_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/ );
  fWrite( "concord.json", sConfig );
  faRun();
  aReview = JSON.parse( fs.readFileSync( sReviewPath, "utf8" ));
  assert.strictEqual( aReview.conflicts.find(( aItem ) => aItem.id === aNextReview.candidate.id ).last_reviewed_at, aReviewedTarget.last_reviewed_at );
  fs.unlinkSync( path.join( sDirFixture, "concord.json" ));
  assert.strictEqual( Number( faRun([ "--count", "--since", "0" ]).sOut.trim()), 0 );

  const aLegacyOpen = { ...aNextReview.candidate, id: "conflict-0000000000000002", status: "open" };
  delete aLegacyOpen.last_reviewed_at;
  aReview.conflicts.push( aLegacyOpen );
  fs.writeFileSync( sReviewPath, JSON.stringify( aReview ));
  const aNextOpen = faJson( faRun([ "--nextopen" ]));
  assert.strictEqual( aNextOpen.candidate.id, aLegacyOpen.id );
  assert.strictEqual( aNextOpen.candidate.status, "open" );
  assert.strictEqual( aNextOpen.next_command, "concord find-conflicts --nextopen" );
  assert.ok( aNextOpen.review_dispatch );
  assert.strictEqual( aNextOpen.review_dispatch.reviewer_start_command, null );
  assert.strictEqual( aNextOpen.review_dispatch.candidate_field, "candidate" );
  assert.deepStrictEqual( aNextOpen.review_dispatch.worker_report, [
    "candidate_id", "verdict", "reason", "evidence",
    "recommended_next_step"
  ]);
  assert.match( aNextOpen.review_dispatch.instructions, /pass the returned candidate directly/i );
  assert.match( aNextOpen.instructions, /must not run `--nextreview`/i );
  assert.match( aNextOpen.instructions, /launch that agent/i );
  assert.match( aNextOpen.instructions, /mark it resolved only after/i );
  assert.match( aNextOpen.instructions, /response's `next_command`/ );
  await new Promise(( fResolve ) => setTimeout( fResolve, 5 ));
  assert.strictEqual( faRun([ "--mark", aLegacyOpen.id, "open" ]).nExit, 0 );
  aReview = JSON.parse( fs.readFileSync( sReviewPath, "utf8" ));
  assert.match( aReview.conflicts.find(( aItem ) => aItem.id === aLegacyOpen.id ).last_reviewed_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/ );
  assert.ok( faJson( faRun([ "--nextopen" ])).candidate.id !== aLegacyOpen.id );
  assert.match( aNextOpen.instructions, /mark it open again to record that review/i );
  await new Promise(( fResolve ) => setTimeout( fResolve, 5 ));
  assert.strictEqual( faRun([ "--mark", aNextReview.candidate.id, "open" ]).nExit, 0 );
  assert.strictEqual( faJson( faRun([ "--nextopen" ])).candidate.id, aLegacyOpen.id );

  assert.strictEqual( faRun([ "--mark", aLegacyOpen.id, "resolved" ]).nExit, 0 );
  assert.strictEqual( faJson( faRun([ "--nextopen" ])).candidate.id, aNextReview.candidate.id );

  assert.strictEqual( faRun([ "--mark", aNextReview.candidate.id, "resolved" ]).nExit, 0 );
  assert.strictEqual( faJson( faRun([ "--nextopen" ])).candidate, null );
  assert.strictEqual( faJson( faRun([ "--nextopen" ])).next_command, null );
  assert.match( faJson( faRun([ "--nextopen" ])).instructions, /no confirmed unresolved conflicts remain/i );

  aReview = JSON.parse( fs.readFileSync( sReviewPath, "utf8" ));
  aReview.conflicts[ 0 ].last_reviewed_at = "not-a-timestamp";
  fs.writeFileSync( sReviewPath, JSON.stringify( aReview ));
  assert.strictEqual( faRun([ "--nextopen" ]).nExit, 2 );
  assert.strictEqual( faRun([ "--nextreview", "--human" ]).nExit, 2 );
  assert.strictEqual( faRun([ "--nextopen", "--limit", "1" ]).nExit, 2 );
  assert.strictEqual( faRun([ "--count", "--human" ]).nExit, 2 );
  [ "--nextreview", "--count" ].forEach(( sCommand ) => {
    assert.strictEqual( faRun([ sCommand, "--since", "bad" ]).nExit, 2 );
  });
});

// @proves s-3qdzw2@23e83f2
// @proves s-jorvck@057c853
/* {#t-cgjphc} */ test( "spec-conflicts validates review status and preserves malformed review files", () => {
  fWriteTree({ vaClaim: faClaims() });
  faRun();
  const sId = faReadReview( sDirFixture ).aReview.conflicts[ 0 ].id;
  const aMarkNew = faRun([ "--mark", sId, "new" ]);
  assert.strictEqual( aMarkNew.nExit, 0 );
  assert.strictEqual( aMarkNew.sOut, "Marked " + sId + " as new.\n" );
  assert.strictEqual(
    faReadReview( sDirFixture ).aReview.conflicts.find(( aItem ) => aItem.id === sId ).status,
    "new"
  );
  const sStatePath = path.join( sDirFixture, "spec-conflicts.json" );
  const sBeforeInvalidMarks = fs.readFileSync( sStatePath, "utf8" );
  const aBadStatus = faRun([ "--mark", sId, "unknown" ]);
  assert.strictEqual( aBadStatus.nExit, 2 );
  assert.match( aBadStatus.sErr, /invalid status/i );
  assert.strictEqual( fs.readFileSync( sStatePath, "utf8" ), sBeforeInvalidMarks );
  assert.strictEqual( faRun([ "--mark", sId ]).nExit, 2 );
  assert.strictEqual( faRun([ "--mark", "not-a-conflict-id", "open" ]).nExit, 2 );
  const aUnknownId = faRun([ "--mark", "conflict-0000000000000000", "open" ]);
  assert.strictEqual( aUnknownId.nExit, 2 );
  assert.match( aUnknownId.sErr, /unknown conflict id/i );
  assert.strictEqual( fs.readFileSync( sStatePath, "utf8" ), sBeforeInvalidMarks );
  const sInvalid = "{ malformed\n";
  fs.writeFileSync( sStatePath, sInvalid );
  const aInvalid = faRun();
  assert.strictEqual( aInvalid.nExit, 2 );
  assert.ok( aInvalid.sErr.includes( "spec-conflicts.json" ));
  assert.strictEqual( fs.readFileSync( sStatePath, "utf8" ), sInvalid );
  assert.strictEqual( faRun([ "--mark", sId, "open" ]).nExit, 2 );
});

// @proves s-auhz9l@5187048
// @proves s-5mgaed@94f4323
// @proves s-wroxli@a1038eb
/* {#t-p2cqkz} */ test( "conflict review write failures report errors and remove temporary files", () => {
  fWriteTree({ vaClaim: faClaims() });
  const fsRename = jest.spyOn( fs, "renameSync" ).mockImplementation(() => {
    throw new Error( "fixture rename failure" );
  });
  try{
    const aRun = faRun();
    assert.strictEqual( aRun.nExit, 2 );
    assert.match( aRun.sErr, /spec-conflicts\.json could not be written/ );
    assert.ok( !fs.existsSync( path.join( sDirFixture, "spec-conflicts.json.tmp-" + process.pid )));
  }
  finally{
    fsRename.mockRestore();
  }
  faRun();
  const sId = faReadReview( sDirFixture ).aReview.conflicts[ 0 ].id;
  const fsRenameMark = jest.spyOn( fs, "renameSync" ).mockImplementation(() => {
    throw new Error( "fixture mark rename failure" );
  });
  try{
    const aMark = faRun([ "--mark", sId, "open" ]);
    assert.strictEqual( aMark.nExit, 2 );
    assert.match( aMark.sErr, /spec-conflicts\.json could not be written/ );
  }
  finally{
    fsRenameMark.mockRestore();
  }
});

// @proves s-ogk3jb@8fa2e26
// @proves s-9tz7a2@99d9da5
// @proves s-szig7f@a0fba79
/* {#t-r1gx0z} */ test( "an invalid shared handout queue fails count, handout and refresh commands", () => {
  fWriteTree({ vaClaim: faClaims() });
  faRun();
  const sPathClaims = fsClaimStorePath( sDirFixture );
  fs.mkdirSync( path.dirname( sPathClaims ), { recursive: true });
  fs.writeFileSync( sPathClaims, "[]\n" );
  const aCount = faRun([ "--count" ]);
  assert.strictEqual( aCount.nExit, 2 );
  assert.match( aCount.sErr, /could not read claim queue: claim queue has an invalid format/ );
  const aHandout = faRun([ "--nextreview" ]);
  assert.strictEqual( aHandout.nExit, 2 );
  assert.match( aHandout.sErr, /could not hand out candidate: claim queue has an invalid format/ );
  const aRefresh = faRun();
  assert.strictEqual( aRefresh.nExit, 2 );
  assert.match( aRefresh.sErr, /could not count eligible candidates: claim queue has an invalid format/ );
});

// @proves s-rh8mff@322b7f7
// @proves s-b97pxb@a56c6b2
// @proves s-iixdd3@05f8734
// @proves s-g0vx2v@a2e1989
// @proves s-9zm2bs@bb16fa3
// @proves s-490dus@bed4927
// @proves s-vf9dot@ceef407
/* {#t-ivpli6} */ test( "the anchor-token index drops frequent tokens and bounds pairs per claim", () => {
  assert.deepStrictEqual(
    fvsToken( "cacheKey cache_key foo! cacheKey 2FA" ),
    [ "cache", "key", "foo", "2", "fa" ]
  );
  const vaFrequent = Array.from({ length: 65 }, ( _, n ) => ({
    sPath: `specs/${n}.md`, nLine: 1, sId: `s-id${n}`,
    sText: "shared vocabulary", asAnchor: [ "code:src/shared.js" ]
  }));
  assert.deepStrictEqual( faCandidatePairs( vaFrequent ), [] );

  const vaBounded = Array.from({ length: 20 }, ( _, n ) => ({
    sPath: `specs/${n}.md`, nLine: 1, sId: `s-id${n}`,
    sText: "related behavior", asAnchor: [ "code:src/shared.js" ]
  }));
  const vaPair = faCandidatePairs( vaBounded );
  assert.ok( vaPair.length > 0 );
  assert.ok( vaPair.length <= vaBounded.length * 8 );
  assert.deepStrictEqual( faCandidatePairs( vaBounded ), vaPair );

  const vaScored = faCandidatePairs([
    { sPath: "specs/a.md", nLine: 1, sId: "s-a", sText: "alpha shared", asAnchor: [ "code:src/a.js" ] },
    { sPath: "specs/b.md", nLine: 1, sId: "s-b", sText: "beta shared", asAnchor: [ "code:src/a.js" ] }
  ]);
  const nCommonWeightSquared = Math.log( 2 ) ** 2;
  const nUniqueWeightSquared = Math.log( 3 ) ** 2;
  const nExpectedScore = nCommonWeightSquared
    / ( nCommonWeightSquared + nUniqueWeightSquared );
  expect( vaScored ).toHaveLength( 1 );
  expect( vaScored[ 0 ].nScore ).toBeCloseTo( nExpectedScore, 12 );
  expect( vaScored[ 0 ].nScore ).toBeGreaterThan( 0 );
  expect( vaScored[ 0 ].nScore ).toBeLessThanOrEqual( 1 );

  const sSharedTokens = Array.from({ length: 10 }, ( _, n ) => `shared${n}word` )
    .join( " " );
  const vaSharedTerms = faCandidatePairs([
    {
      sPath: "specs/a.md", nLine: 1, sId: "s-many-a",
      sText: `${sSharedTokens} alphaunique`, asAnchor: [ "code:src/a.js" ]
    }, {
      sPath: "specs/b.md", nLine: 1, sId: "s-many-b",
      sText: `${sSharedTokens} betaunique`, asAnchor: [ "code:src/a.js" ]
    }
  ]);
  expect( vaSharedTerms ).toHaveLength( 1 );
  expect( vaSharedTerms[ 0 ].asSharedTerms ).toHaveLength( 8 );

  const vaTied = [
    { sPath: "specs/c.md", nLine: 1, sId: "s-c", sText: "same words", asAnchor: [ "code:src/a.js" ] },
    { sPath: "specs/a.md", nLine: 1, sId: "s-a", sText: "same words", asAnchor: [ "code:src/a.js" ] },
    { sPath: "specs/b.md", nLine: 1, sId: "s-b", sText: "same words", asAnchor: [ "code:src/a.js" ] }
  ];
  const vaSorted = faCandidatePairs( vaTied ).map(( aPair ) => [
    aPair.aFirst.sId, aPair.aSecond.sId
  ]);
  expect( vaSorted ).toEqual([ [ "s-a", "s-b" ], [ "s-a", "s-c" ], [ "s-b", "s-c" ] ]);
  expect( faCandidatePairs( vaTied.slice().reverse()).map(( aPair ) => [
    aPair.aFirst.sId, aPair.aSecond.sId
  ])).toEqual( vaSorted );

  const vaDistributed = Array.from({ length: 80 }, ( _, n ) => ({
    sPath: `specs/distributed-${n}.md`, nLine: 1, sId: `s-dist${n}`,
    sText: `needle item${n}`,
    asAnchor: [ n < 40 ? "code:src/first.js" : "code:src/second.js" ]
  }));
  assert.ok( faCandidatePairs( vaDistributed ).length > 0 );
});
