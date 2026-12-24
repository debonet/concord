"use strict";

const { asVerdictForFlag, asFlagNote } = require( "../../query/scripts/query-state-transitions.js" );

// @proves s-t2f62k
// @proves s-24s1qb
// @proves s-khw3hm
// @proves s-ggobif
/* {#it-95evzx} */ test( "verdict flags map to records and only supported flags accept notes", () => {
  expect( asVerdictForFlag ).toEqual({
    "--pass": "pass",
    "--fail": "fail",
    "--unable": "unable",
    "--reopen": "reopen"
  });
  expect( Array.from( asFlagNote )).toEqual([
    "--pass", "--fail", "--unable"
  ]);
  expect( asFlagNote.has( "--reopen" )).toBe( false );
});
