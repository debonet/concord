"use strict";

const { asVerdictReset } = require( "../scripts/query-state-transitions.js" );

// @------

// @proves s-n2gmnc
/* {#ut-6vc7d4} */ test( "reset verdict set contains only reset, reopen and unable", () => {
  expect( Array.from( asVerdictReset ).sort())
    .toEqual([ "reopen", "reset", "unable" ]);
});



