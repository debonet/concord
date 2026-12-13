"use strict";

const { fvsReasonForTargets } = require( "../scripts/spec-map-index.js" );

// @proves s-7h4j0s
// @proves s-w75973
/* {#ut-qltua6} */ test( "target-list validation accepts pointer targets and rejects malformed placement", () => {
  expect( fvsReasonForTargets({ sType: "p", sTargets: "s-abc123,specs/a.md" }))
    .toEqual([]);
  expect( fvsReasonForTargets({ sType: "p", sTargets: "" }))
    .toEqual([ "empty target" ]);
  expect( fvsReasonForTargets({ sType: "p", sTargets: "../outside" }))
    .toEqual([ "target ../outside in no known form" ]);
  expect( fvsReasonForTargets({ sType: "p", sTargets: null }))
    .toEqual([ "no target list on a line of type pointer (p)" ]);
  expect( fvsReasonForTargets({ sType: "s", sTargets: null })).toEqual([]);
  expect( fvsReasonForTargets({ sType: "s", sTargets: "s-abc123" }))
    .toEqual([ "target list on a line of type statement (s)" ]);
});
