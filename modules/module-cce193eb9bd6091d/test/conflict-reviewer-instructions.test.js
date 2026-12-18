// @spec modules/module-cce193eb9bd6091d/specs/conflict-detection/spec-conflicts.md
"use strict";

const assert = require( "assert" );
const {
  sReviewInstructions, sNextReviewInstructions
} = require( "../scripts/find-conflicts-report.js" );

// @proves s-bdvkyx
// @proves s-nc4c5e
/* {#ut-hf3oke} */ test( "reviewer instruction strings require a single candidate and defined verdicts", () => {
  assert.match( sReviewInstructions,
    /each reviewer must get its candidate by running `concord find-conflicts --nextreview` as its first review action/i );
  assert.match( sNextReviewInstructions, /review only this candidate/i );
  assert.match( sNextReviewInstructions,
    /`incorrect` when both claims can be true/i );
  assert.match( sNextReviewInstructions,
    /`confirmed_conflict` when the claims cannot both be true/i );
  assert.match( sNextReviewInstructions,
    /`inconclusive` when evidence is insufficient or the candidate is stale/i );
});
