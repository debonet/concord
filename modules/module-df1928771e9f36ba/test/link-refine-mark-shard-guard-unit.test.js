"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const { fzMarkShardGuard } = require( "../scripts/link-refine.js" );

const fsShardFor = ( sReviewId ) => {
  const sHash = crypto.createHash( "sha256" ).update( sReviewId, "utf8" ).digest( "hex" );
  return `${BigInt( "0x" + sHash ) % 2n + 1n}/2`;
};

// @proves s-wvxc6z
/* {#ut-ve0ux5} */ test( "mark shard guard rejects a foreign shard with a diagnostic", () => {
  const sReviewId = "link-guard-fixture";
  const sRightShard = fsShardFor( sReviewId );
  const sWrongShard = sRightShard === "1/2" ? "2/2" : "1/2";
  const nWrongIndex = BigInt( sWrongShard.split( "/" )[ 0 ] );
  const vaErrors = [];
  const aCandidate = { sReviewId };

  const nStatus = fzMarkShardGuard(
    aCandidate, sReviewId, {
      nIndex: nWrongIndex, nFanout: 2n, sValue: sWrongShard
    },
    ( sText ) => vaErrors.push( sText )
  );

  assert.strictEqual( nStatus, 1 );
  assert.deepStrictEqual( vaErrors, [
    `concord migrate link-refine: candidate ${sReviewId}`
      + ` is not assigned to shard ${sWrongShard}\n`
  ] );
});

// @proves s-wvxc6z
/* {#ut-i26yw5} */ test( "mark shard guard accepts its shard and unsharded marking", () => {
  const sReviewId = "link-guard-fixture";
  const sRightShard = fsShardFor( sReviewId );
  const aCandidate = { sReviewId };
  const vaErrors = [];
  const nIndex = BigInt( sRightShard.split( "/" )[ 0 ] );

  assert.strictEqual( fzMarkShardGuard(
    aCandidate, sReviewId, { nIndex, nFanout: 2n, sValue: sRightShard },
    ( sText ) => vaErrors.push( sText )
  ), 0 );
  assert.strictEqual( fzMarkShardGuard(
    aCandidate, sReviewId, null, ( sText ) => vaErrors.push( sText )
  ), 0 );
  assert.deepStrictEqual( vaErrors, [] );
});
