"use strict";

const { ffnUnitForKey } = require( "../scripts/spec-coverage-v8.js" );
const { nUnitFile } = require( "../scripts/spec-coverage-collect.js" );

// @proves s-wnf4e0
/* {#ut-xlbss8} */ test( "ffnUnitForKey resolves a source callsite before its key and falls back when unresolved", () => {
  const fUnitFor = ffnUnitForKey({
    bWindow: true,
    vaTest: [
      { sName: "different runtime title", nKey: "same-key", nSourceLine: 10 },
      { sName: "parameterized invocation", nKey: "other-key", nSourceLine: 20 }
    ]
  });

  expect( fUnitFor({ nSourceLine: 20, nKey: "same-key" })).toBe( 1 );
  expect( fUnitFor({ nSourceLine: null, nKey: "other-key" })).toBe( 1 );
  expect( fUnitFor({ nSourceLine: 99, nKey: "unknown-key" }))
    .toBe( nUnitFile );
});
