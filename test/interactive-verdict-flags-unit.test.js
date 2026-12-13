"use strict";

const { asVerdictForFlag, asFlagNote } = require( "../scripts/spec-map-index.js" );

// @proves s-khw3hm
// @proves s-ggobif
/* {#ut-95evzx} */ test( "verdict flags map to records and only supported flags accept notes", () => {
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
