"use strict";

const assert = require( "node:assert/strict" );
const { faPublicClaim } = require( "../scripts/find-conflicts-report.js" );

// @proves s-1897lp
/* {#ut-kbyh21} */ test( "public conflict claim includes its type, id, location and complete text", () => {
  const aClaim = {
    sType: "g",
    sId: "g-abc123",
    sPath: "guidance/review.md",
    nLine: 14,
    sText: "Keep the report count-only by default."
  };

  assert.deepStrictEqual( faPublicClaim( aClaim ), {
    claim_type: "g",
    claim_id: "g-abc123",
    statement_id: "g-abc123",
    path: "guidance/review.md",
    line: 14,
    text: "Keep the report count-only by default."
  });
});
