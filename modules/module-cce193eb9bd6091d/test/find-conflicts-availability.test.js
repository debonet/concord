"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const {
  fnCountAvailable
} = require( "../scripts/find-conflicts-workflow.js" );
const { fsClaimStorePath }
  = require( "../scripts/find-conflicts-claim-store.js" );

// @spec modules/module-cce193eb9bd6091d/specs/conflict-detection/spec-conflicts.md
// @proves s-4phc2k
// @proves s-9tz7a2
// @proves s-ij58ip
/* {#ut-map5i8} */ test( "conflict count cooldown excludes recent handouts and preserves its queue", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( process.cwd(), "tmp", "find-conflicts-availability-" )
  );
  const sClaimPath = fsClaimStorePath( sDirRoot );
  const nNow = 1_800_000_000_000;
  const fStamp = ( nOffset ) => new Date( nNow + nOffset ).toISOString();
  const aClaims = {
    "conflict-recent": fStamp( -500 ),
    "conflict-boundary": fStamp( -1000 ),
    "conflict-old": fStamp( -10000 ),
    "conflict-future": fStamp( 10000 )
  };
  const sClaimsText = JSON.stringify( aClaims );
  const aReview = { conflicts: [
    { id: "conflict-unhanded", status: "new" },
    { id: "conflict-recent", status: "new" },
    { id: "conflict-boundary", status: "new" },
    { id: "conflict-old", status: "new" },
    { id: "conflict-future", status: "new" },
    { id: "conflict-open", status: "open" },
    { id: "conflict-resolved", status: "resolved" }
  ]};
  const fnOriginalNow = Date.now;
  try{
    fs.mkdirSync( path.dirname( sClaimPath ), { recursive: true });
    fs.writeFileSync( sClaimPath, sClaimsText );
    Date.now = () => nNow;

    assert.strictEqual( fnCountAvailable( sDirRoot, aReview, 1000 ), 3 );
    assert.strictEqual( fnCountAvailable( sDirRoot, aReview, 0 ), 4 );
    assert.strictEqual( fs.readFileSync( sClaimPath, "utf8" ), sClaimsText );
    assert.strictEqual( fs.existsSync( sClaimPath + ".lock" ), false );
  } finally{
    Date.now = fnOriginalNow;
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
