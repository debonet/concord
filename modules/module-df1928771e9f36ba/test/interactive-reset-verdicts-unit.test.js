"use strict";

const {
  fnRecordResetLast, fsDateReset
} = require( "../../../test/query-test-api.js" );
const { asVerdictReset } = require( "../scripts/query-state-transitions.js" );

// @spec modules/module-df1928771e9f36ba/specs/query-state-transitions.md
// @proves s-n2gmnc
// @proves s-yu6zet
/* {#ut-6vc7d4} */ test( "reset verdict set contains only reset, reopen and unable", () => {
  expect( Array.from( asVerdictReset ).sort())
    .toEqual([ "reopen", "reset", "unable" ]);
});

// @proves s-yu6zet
/* {#ut-wpuvp4} */ test( "finds the last reset, reopen or unable record", () => {
  expect( fnRecordResetLast([
    { sVerdict: "pass" },
    { sVerdict: "reset" },
    { sVerdict: "fail" },
    { sVerdict: "unable" }
  ])).toBe( 3 );
  expect( fnRecordResetLast([
    { sVerdict: "reopen" }, { sVerdict: "pass" }
  ])).toBe( 0 );
  expect( fnRecordResetLast([{ sVerdict: "pass" }])).toBe( -1 );
  expect( fnRecordResetLast([])).toBe( -1 );
});

// @proves s-yu6zet
/* {#ut-zusirh} */ test( "returns the date of the latest reset record or empty text", () => {
  expect( fsDateReset({ vaRecord: [
    { sVerdict: "reset", sDate: "2026-01-02" },
    { sVerdict: "pass", sDate: "2026-01-03" },
    { sVerdict: "unable", sDate: "2026-01-04" }
  ]})).toBe( "2026-01-04" );
  expect( fsDateReset({ vaRecord: [
    { sVerdict: "pass", sDate: "2026-01-05" },
    { sVerdict: "fail", sDate: "2026-01-06" }
  ]})).toBe( "" );
});
