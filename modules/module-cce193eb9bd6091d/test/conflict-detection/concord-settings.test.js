"use strict";

const fs = require( "fs" );
const path = require( "path" );
const sDirRepo = path.join( __dirname, "../../../.." );
const fsRepoText = ( sPathRel ) => fs.readFileSync(
  path.join( sDirRepo, sPathRel ), "utf8"
);

// @spec modules/module-cce193eb9bd6091d/specs/conflict-detection/spec-conflicts.md
// @proves s-nc4c5e
/* {#ut-44ptar} */ test( "concord-settings — conflict-reviewer distinguishes conflict verdicts without changing review state", () => {
  const sRole = fsRepoText( "roles/conflict-reviewer.md" );
  expect( sRole ).toMatch( /Return `incorrect` when they can, `confirmed_conflict` when they cannot/i );
  expect( sRole ).toMatch( /`inconclusive` when the evidence is insufficient or stale/i );
  expect( sRole ).toMatch( /do not edit project files/i );
  expect( sRole ).toMatch( /do not .*mark the candidate/i );
});

// @proves s-hr7p9x
/* {#ut-yce524} */ test( "concord-settings — conflict-reviewer response schema names every required field", () => {
  const sRole = fsRepoText( "roles/conflict-reviewer.md" );
  expect( sRole ).toContain( "Return exactly one JSON object with these fields:" );
  expect( sRole ).toContain( '"candidate_id": "conflict-0123456789abcdef"' );
  expect( sRole ).toContain( '"verdict": "incorrect | confirmed_conflict | inconclusive | not_assigned"' );
  expect( sRole ).toContain( '"remaining_count": 12' );
  expect( sRole ).toContain( '"reason": "A concise explanation of the verdict"' );
  expect( sRole ).toContain( '"evidence": [' );
  expect( sRole ).toContain( '"recommended_next_step": "What the coordinator should do"' );
});

