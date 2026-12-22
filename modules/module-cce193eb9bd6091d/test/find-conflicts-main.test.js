"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fsHashForText } = require( "../../module-df1928771e9f36ba/artifact-model/scripts/artifact-text-identity.js" );
const { fzMain } = require( "../scripts/find-conflicts.js" );

const sDirFixture = path.join(
  __dirname, "..", "tmp", "find-conflicts-main-" + process.pid
);

const fHash = ( sText ) => fsHashForText( sText.replace( /\s+/g, " " ).trim());

const fWrite = ( sRelative, sText ) => {
  const sPath = path.join( sDirFixture, sRelative );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

const faRun = ( vsArg = [] ) => {
  let sOut = "", sErr = "";
  const nExit = fzMain(
    vsArg, sDirFixture,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
  );
  return { nExit, sOut, sErr };
};

// @proves s-w3u13c
// @proves s-k28ggu
// @proves s-a5663z
// @proves s-6j3n2p
// @proves s-a7d2ke
// @proves s-1o8t4f
// @proves s-xrmdr0
// @proves s-4we0bz
// @proves s-2gc1dv
/* {#ut-d0ya12} */ test( "fzMain refreshes the review set and keeps default output count-only", () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDirFixture, "intent" ), { recursive: true });
  fs.mkdirSync( path.join( sDirFixture, "guidance" ), { recursive: true });
  const sFirst = "The cache expires after five seconds.";
  const sSecond = "The cache remains available after ten seconds.";
  fWrite( "concord.json", JSON.stringify({
    name: "Conflict main fixture",
    spec_directories: [ "specs" ],
    intent_directories: [ "intent" ],
    guidance_directories: [ "guidance" ],
    suites: [{ name: "root", directories: [ "test" ]}],
    languages: [ "javascript" ],
    read_directories: [ "src" ],
    ignored_directories: [],
    record_file: "test/record.jsonl"
  }) + "\n" );
  fWrite( "specs/cache.md", "# Cache\n\n"
    + `* {#s-aaaaaa} ${sFirst}\n`
    + `* {#s-bbbbbb} ${sSecond}\n` );
  fWrite( "src/cache.js",
    `// @implements s-aaaaaa@${fHash( sFirst )}\n`
    + `// @implements s-bbbbbb@${fHash( sSecond )}\n`
    + "module.exports = {};\n"
  );
  fWrite( "test/cache.test.js",
    `// @proves s-aaaaaa@${fHash( sFirst )}\n`
    + `// @proves s-bbbbbb@${fHash( sSecond )}\n`
    + "/* {#ut-aaaaaa} */ test( \"cache policy\", () => {} );\n"
  );
  fWrite( "spec-conflicts.json", JSON.stringify({
    version: 1,
    conflicts: [{
      id: "conflict-1111111111111111",
      status: "open",
      score: 0.4,
      first: { path: "specs/old.md", line: 3, statement_id: "s-old", text: "Old claim." },
      second: { path: "specs/other.md", line: 7, statement_id: "s-other", text: "Other claim." },
      shared_terms: [ "claim" ],
      possible_issue: "Check the old claims."
    }]
  }) + "\n" );

  const aDefault = faRun();
  assert.strictEqual( aDefault.nExit, 0 );
  assert.strictEqual( aDefault.sErr, "" );
  assert.match( aDefault.sOut, /^\d+\n$/ );
  assert.ok( Number( aDefault.sOut ) > 0 );
  assert.doesNotMatch( aDefault.sOut, /conflict-|s-aaaaaa|cache/i );
  assert.ok( fs.existsSync( path.join( sDirFixture, "spec-conflicts.json" )));
  assert.ok( JSON.parse( fs.readFileSync(
    path.join( sDirFixture, "spec-conflicts.json" ), "utf8"
  )).conflicts.some(( aRecord ) => aRecord.id === "conflict-1111111111111111" ));

  const aCount = faRun([ "--count" ]);
  assert.strictEqual( aCount.nExit, 0 );
  assert.strictEqual( aCount.sOut, aDefault.sOut );

  const aHuman = faRun([ "--human" ]);
  assert.strictEqual( aHuman.nExit, 0 );
  assert.match( aHuman.sOut, /The following is a list of potential conflicts/i );
  assert.match( aHuman.sOut, /The cache expires after five seconds\./ );
  assert.match( aHuman.sOut, /The cache remains available after ten seconds\./ );
  assert.match( aHuman.sOut, /src\/cache\.js/ );

  const sThird = "The queue retains tasks for five seconds.";
  const sFourth = "The queue discards tasks after ten seconds.";
  fWrite( "specs/queue.md", "# Queue\n\n"
    + `* {#s-cccccc} ${sThird}\n`
    + `* {#s-dddddd} ${sFourth}\n` );
  fWrite( "src/queue.js",
    `// @implements s-cccccc@${fHash( sThird )}\n`
    + `// @implements s-dddddd@${fHash( sFourth )}\n`
    + "module.exports = {};\n"
  );
  fWrite( "test/queue.test.js",
    `// @proves s-cccccc@${fHash( sThird )}\n`
    + `// @proves s-dddddd@${fHash( sFourth )}\n`
    + "/* {#ut-aaaaab} */ test( \"queue policy\", () => {} );\n"
  );
  assert.strictEqual( faRun([ "--count" ]).sOut, aDefault.sOut );
  const aRefreshed = faRun();
  assert.strictEqual( aRefreshed.nExit, 0 );
  assert.strictEqual( Number( aRefreshed.sOut ), Number( aDefault.sOut ) + 1 );

  const aInvalid = faRun([ "--count", "--human" ]);
  assert.strictEqual( aInvalid.nExit, 2 );
  assert.strictEqual( aInvalid.sOut, "" );
  assert.match( aInvalid.sErr, /usage: concord find-conflicts/ );
});
