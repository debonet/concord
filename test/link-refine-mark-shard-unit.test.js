"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../modules/module-df1928771e9f36ba/scripts/link-refine.js" );
const { fsHashForText } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-text-identity.js" );

const sRoot = path.join( __dirname, "..", "tmp", `link-refine-mark-shard-${process.pid}` );
const sStatement = "The marked behavior is preserved.";

const fWrite = ( sRelative, sText ) => {
  const sPath = path.join( sRoot, sRelative );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sText );
};

const fRun = ( vsArgs ) => {
  let sOut = "";
  let sErr = "";
  const nExit = fzMain( vsArgs, sRoot,
    ( sText ) => { sOut += sText; },
    ( sText ) => { sErr += sText; }
  );
  return { nExit, sOut, sErr };
};

const fsShardFor = ( sReviewId ) => {
  const sHash = crypto.createHash( "sha256" ).update( sReviewId, "utf8" ).digest( "hex" );
  return `${BigInt( "0x" + sHash ) % 2n + 1n}/2`;
};

beforeEach(() => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( sRoot, { recursive: true });
  fWrite( "concord.json", JSON.stringify({
    name: "link-refine mark shard unit fixture",
    suites: [{ name: "unit", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "src" ],
    ignored_directories: [],
    record_file: "tmp/record.json"
  }) + "\n" );
  fWrite( "specs/a.md", [
    "# Link refinement fixture", "", "## Behavior", "",
    `* {#s-rf0001} ${sStatement}`, ""
  ].join( "\n" ));
  fWrite( "test/a.test.js", [
    "// @spec specs/a.md",
    `// @proves s-rf0001@${fsHashForText( sStatement )}`,
    "/* {#ut-fixtur} */ test( \"the behavior\", () => assert.strictEqual( true, true ));",
    ""
  ].join( "\n" ));
  for( const sName of [ "alpha", "beta" ] ){
    fWrite( `src/${sName}.js`, [
      `// @implements s-rf0001@${fsHashForText( sStatement )}`,
      `export const ${sName} = true;`, ""
    ].join( "\n" ));
  }
});

afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-wvxc6z
/* {#it-q2aavi} */ test( "mark with a shard rejects another shard without writing, then accepts its own", () => {
  const aNext = JSON.parse( fRun([ "--next" ]).sOut );
  const sReviewId = aNext.candidate.review_id;
  const sRightShard = fsShardFor( sReviewId );
  const sWrongShard = sRightShard === "1/2" ? "2/2" : "1/2";
  const sRecord = path.join( sRoot, ".concord", "link-refinements", `${sReviewId}.json` );

  const aWrong = fRun([ "--mark", sReviewId, "keep", "--shard", sWrongShard ]);
  assert.strictEqual( aWrong.nExit, 1 );
  assert.strictEqual( aWrong.sOut, "" );
  assert.match( aWrong.sErr, /not assigned to shard/ );
  assert.strictEqual( fs.existsSync( sRecord ), false );

  const aCorrect = fRun([ "--mark", sReviewId, "keep", "--shard", sRightShard ]);
  assert.strictEqual( aCorrect.nExit, 0 );
  assert.strictEqual( aCorrect.sErr, "" );
  assert.strictEqual( JSON.parse( aCorrect.sOut ).marked, sReviewId );
  assert.strictEqual( fs.existsSync( sRecord ), true );

  const aAnother = JSON.parse( fRun([ "--next" ]).sOut );
  assert.notStrictEqual( aAnother.candidate.review_id, sReviewId );
  const aWithoutShard = fRun([ "--mark", aAnother.candidate.review_id, "keep" ]);
  assert.strictEqual( aWithoutShard.nExit, 0 );
  assert.strictEqual( JSON.parse( aWithoutShard.sOut ).marked, aAnother.candidate.review_id );
});
