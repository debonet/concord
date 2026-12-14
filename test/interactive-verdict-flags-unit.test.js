"use strict";

const { asVerdictForFlag, asFlagNote } = require(
  "../scripts/query-state-transitions.js"
);

// @proves s-khw3hm
// @proves s-ggobif
// @proves s-t2f62k
/* {#ut-68kp0w} */ test( "verdict flags map to their recorded verdict names", () => {
  expect( asVerdictForFlag ).toEqual({
    "--pass": "pass",
    "--fail": "fail",
    "--unable": "unable",
    "--reopen": "reopen"
  });
});

// @proves s-24s1qb
/* {#ut-29ysp4} */ test( "only pass, fail, and unable accept a note", () => {
  expect( Array.from( asFlagNote )).toEqual([
    "--pass", "--fail", "--unable"
  ]);
  expect( asFlagNote.has( "--reopen" )).toBe( false );
});
