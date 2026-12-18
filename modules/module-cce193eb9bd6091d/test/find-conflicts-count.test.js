"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzCount } = require( "../scripts/find-conflicts-workflow.js" );
const { fsClaimStorePath }
  = require( "../scripts/find-conflicts-claim-store.js" );

// @spec modules/module-cce193eb9bd6091d/specs/conflict-detection/spec-conflicts.md
// @proves s-0e4cgz
// @proves s-j5m8r0
/* {#ut-x1thi5} */ test( "find-conflicts count prints the eligible count and reports an unreadable claim queue", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( process.cwd(), "tmp", "find-conflicts-count-" )
  );
  const sClaimPath = fsClaimStorePath( sDirRoot );
  const aReview = { conflicts: [
    { id: "conflict-eligible", status: "new" },
    { id: "conflict-open", status: "open" }
  ]};
  let sOut = "";
  let sErr = "";

  try{
    assert.strictEqual(
      fzCount( sDirRoot, aReview, 3600000,
        ( sText ) => { sOut += sText; }, ( sText ) => { sErr += sText; }
      ),
      0
    );
    assert.strictEqual( sOut, "1\n" );
    assert.strictEqual( sErr, "" );

    fs.mkdirSync( path.dirname( sClaimPath ), { recursive: true });
    fs.writeFileSync( sClaimPath, "{ malformed" );
    sOut = "";
    sErr = "";
    assert.strictEqual(
      fzCount( sDirRoot, aReview, 3600000,
        ( sText ) => { sOut += sText; }, ( sText ) => { sErr += sText; }
      ),
      2
    );
    assert.strictEqual( sOut, "" );
    assert.match( sErr, /could not read claim queue: .*JSON/ );
  } finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
