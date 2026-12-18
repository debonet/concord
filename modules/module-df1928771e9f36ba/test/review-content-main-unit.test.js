"use strict";

const assert = require( "assert" );
const childProcess = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain, fsClaimStorePath } = require( "../scripts/review-content.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "review-content-main-unit-" + process.pid
);
const aCandidateOne = {
  id: "content-aaaaaaaaaaaaaaaa", semantic_id: "s-aaaaaa",
  content_hash: "a".repeat( 64 ), type: "statement", path: "specs/a.md",
  line: 4, text: "one obligation", criteria: "one testable obligation"
};
const aCandidateTwo = {
  id: "content-bbbbbbbbbbbbbbbb", semantic_id: "s-bbbbbb",
  content_hash: "b".repeat( 64 ), type: "statement", path: "specs/b.md",
  line: 4, text: "another obligation", criteria: "one testable obligation"
};

const fWrite = ( sRelative, sText ) => {
  const sPath = path.join( sDirFixture, sRelative );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

const fWriteTree = () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  [ "specs", "intent", "guidance", "test", "src", "tmp" ].forEach(( sDir ) => (
    fs.mkdirSync( path.join( sDirFixture, sDir ), { recursive: true })
  ));
  fWrite( "concord.json", JSON.stringify({
    name: "Content review unit fixture",
    spec_directories: [ "specs" ], intent_directories: [ "intent" ],
    guidance_directories: [ "guidance" ],
    suites: [{ name: "root", directories: [ "test" ]}],
    languages: [ "javascript" ], read_directories: [ "src" ],
    ignored_directories: [], record_file: "test/record.jsonl"
  }) + "\n" );
  fWrite( "specs/a.md", "# A\n\n* {#s-aaaaaa} One obligation.\n" );
};

const faRun = ( vsArg, vaCandidate = [ aCandidateOne, aCandidateTwo ]) => {
  let sOut = "", sErr = "";
  const nExit = fzMain(
    vsArg, sDirFixture,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    { faBuildCandidateIndex: () => vaCandidate }
  );
  return { nExit, sOut, sErr };
};

const faChildNext = () => new Promise(( fResolve, fReject ) => {
  const sModule = path.join( sDirRepo, "modules/module-df1928771e9f36ba/scripts/review-content.js" );
  const sScript = `
    const { fzMain } = require(${JSON.stringify( sModule )});
    const sRoot = process.argv[1];
    const vaCandidate = JSON.parse(process.argv[2]);
    let sOut = "", sErr = "";
    const nExit = fzMain(["--nextreview"], sRoot,
      (s) => { sOut += s; }, (s) => { sErr += s; },
      { faBuildCandidateIndex: () => vaCandidate });
    if(nExit !== 0){ process.stderr.write(sErr); process.exit(nExit); }
    process.stdout.write(sOut);
  `;
  const aChild = childProcess.spawn( process.execPath, [
    "-e", sScript, sDirFixture,
    JSON.stringify([ aCandidateOne, aCandidateTwo ])
  ], { cwd: sDirFixture, stdio: [ "ignore", "pipe", "pipe" ] });
  let sOut = "", sErr = "";
  aChild.stdout.on( "data", ( sChunk ) => { sOut += sChunk; });
  aChild.stderr.on( "data", ( sChunk ) => { sErr += sChunk; });
  aChild.on( "error", fReject );
  aChild.on( "close", ( nCode ) => {
    if( nCode !== 0 ){
      fReject( new Error( sErr || `child exited ${nCode}` ));
      return;
    }
    fResolve( JSON.parse( sOut ));
  });
});

// @proves s-5woy4l
// @proves s-ptcspv
// @proves s-kjlp5v
/* {#ut-cpcz7y} */ test( "review command counts eligibility and atomically returns distinct handouts", async () => {
  fWriteTree();
  assert.deepStrictEqual( faRun([]), { nExit: 0, sOut: "2\n", sErr: "" });

  const [ aFirst, aSecond ] = await Promise.all([ faChildNext(), faChildNext() ]);
  assert.notStrictEqual( aFirst.candidate.id, aSecond.candidate.id );
  assert.deepStrictEqual(
    [ aFirst.remaining_count, aSecond.remaining_count ].sort(), [ 0, 1 ]
  );
  [ aFirst, aSecond ].forEach(( aResult ) => {
    assert.strictEqual( aResult.review_dispatch.required, true );
    assert.strictEqual( aResult.review_dispatch.agent, "content-reviewer" );
    assert.match( aResult.instructions, /--mark <review-id>/ );
    assert.ok( aResult.handed_out_at );
  });
  assert.deepStrictEqual( faRun([ "--count" ]), {
    nExit: 0, sOut: "0\n", sErr: ""
  });
  const aNone = JSON.parse( faRun([ "--nextreview" ]).sOut );
  assert.strictEqual( aNone.candidate, null );
  assert.strictEqual( aNone.remaining_count, 0 );
  assert.match( aNone.instructions, /no additional content-review candidates/i );

  const sClaims = fsClaimStorePath( sDirFixture );
  const aClaims = JSON.parse( fs.readFileSync( sClaims, "utf8" ));
  const sOld = new Date( Date.now() - 2 * 60 * 60 * 1000 ).toISOString();
  Object.keys( aClaims ).forEach(( sId ) => { aClaims[ sId ] = sOld; });
  fs.writeFileSync( sClaims, JSON.stringify( aClaims, null, 2 ) + "\n" );
  assert.deepStrictEqual( faRun([ "--count" ]), {
    nExit: 0, sOut: "2\n", sErr: ""
  });
});

// @proves s-jhfhgy
// @proves s-kxbyu7
/* {#ut-l6spna} */ test( "mark persists one evidence verdict without changing project files", () => {
  fWriteTree();
  const sConfigBefore = fs.readFileSync(
    path.join( sDirFixture, "concord.json" ), "utf8"
  );
  const sSpecBefore = fs.readFileSync(
    path.join( sDirFixture, "specs/a.md" ), "utf8"
  );

  const aMarked = faRun([
    "--mark", aCandidateOne.id, "adequate", "--note", "Evidence checked."
  ], [ aCandidateOne ]);
  assert.strictEqual( aMarked.nExit, 0, aMarked.sErr );
  assert.deepStrictEqual( JSON.parse( aMarked.sOut ), {
    recorded: true, candidate_id: aCandidateOne.id, verdict: "adequate",
    remaining_count: 0
  });

  const sDirRecords = path.join( sDirFixture, ".concord/content-reviews" );
  const vsRecords = fs.readdirSync( sDirRecords );
  assert.strictEqual( vsRecords.length, 1 );
  assert.strictEqual( vsRecords[ 0 ], aCandidateOne.id + ".json" );
  const aRecord = JSON.parse( fs.readFileSync(
    path.join( sDirRecords, vsRecords[ 0 ] ), "utf8"
  ));
  assert.deepStrictEqual( aRecord, {
    version: 1, id: aCandidateOne.id,
    semantic_id: aCandidateOne.semantic_id,
    content_hash: aCandidateOne.content_hash, verdict: "adequate",
    note: "Evidence checked.", reviewed_at: aRecord.reviewed_at
  });
  assert.ok( Date.parse( aRecord.reviewed_at ));
  assert.strictEqual( fs.readFileSync(
    path.join( sDirFixture, "concord.json" ), "utf8"
  ), sConfigBefore );
  assert.strictEqual( fs.readFileSync(
    path.join( sDirFixture, "specs/a.md" ), "utf8"
  ), sSpecBefore );
  assert.deepStrictEqual( faRun([ "--count" ], [ aCandidateOne ]), {
    nExit: 0, sOut: "0\n", sErr: ""
  });
  assert.deepStrictEqual( faRun([ "--count" ], []), {
    nExit: 0, sOut: "0\n", sErr: ""
  });

  const aChanged = { ...aCandidateOne, content_hash: "c".repeat( 64 ) };
  assert.deepStrictEqual( faRun([ "--count" ], [ aChanged ]), {
    nExit: 0, sOut: "1\n", sErr: ""
  });
});
