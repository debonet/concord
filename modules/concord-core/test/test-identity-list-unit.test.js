"use strict";

const { aListTestIdentityBad } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-qsqazd
/* {#ut-8o4u9u} */ test( "formats test identity findings with their file and declaration line", () => {
  const aEntry = {
    sPath: "test/example.test.js",
    nLine: 18,
    sProblem: "malformed test identity marker {#ut-bad!!}"
  };

  expect( aListTestIdentityBad.fsLine( aEntry )).toBe(
    "test/example.test.js:18  malformed test identity marker {#ut-bad!!}"
  );
  expect( aListTestIdentityBad.faPlace( aEntry )).toBe( aEntry );
});
