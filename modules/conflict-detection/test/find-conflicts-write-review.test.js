"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzWriteReview } = require( "../scripts/find-conflicts-review-store.js" );

// @proves s-auhz9l
/* {#ut-m74n48} */ test( "fzWriteReview persists the versioned review file and cleans up failed writes", () => {
  const sDirRoot = path.join( __dirname, "..", "tmp", "find-conflicts-write-review-" + process.pid );
  fs.rmSync( sDirRoot, { recursive: true, force: true } );
  fs.mkdirSync( sDirRoot, { recursive: true } );
  const aReview = { version: 1, conflicts: [] };
  try {
    assert.strictEqual( fzWriteReview( sDirRoot, aReview ), null );
    const sReviewPath = path.join( sDirRoot, "spec-conflicts.json" );
    const sWritten = fs.readFileSync( sReviewPath, "utf8" );
    assert.deepStrictEqual( JSON.parse( sWritten ), aReview );
    assert.ok( sWritten.endsWith( "\n" ));
    assert.strictEqual( fs.readdirSync( sDirRoot ).includes(
      "spec-conflicts.json.tmp-" + process.pid
    ), false );

    fs.unlinkSync( sReviewPath );
    fs.mkdirSync( sReviewPath );
    const sProblem = fzWriteReview( sDirRoot, aReview );
    assert.match( sProblem, /^spec-conflicts\.json could not be written:/ );
    assert.strictEqual( fs.readdirSync( sDirRoot ).includes(
      "spec-conflicts.json.tmp-" + process.pid
    ), false );
  } finally {
    fs.rmSync( sDirRoot, { recursive: true, force: true } );
  }
});
