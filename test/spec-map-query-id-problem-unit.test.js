"use strict";

const { fsProblemForId } = require( "../scripts/spec-map-index.js" );

// @proves s-kzyb2a
/* {#ut-jvb6nf} */ test( "describes missing and duplicate specification ids", () => {
  expect( fsProblemForId( "s-missing", 0 )).toBe(
    "query: no spec marks s-missing\n"
  );
  expect( fsProblemForId( "s-shared", 2 )).toBe(
    "query: s-shared is marked at 2 places\n"
  );
  expect( fsProblemForId( "m-shared", 3 )).toBe(
    "query: m-shared is marked at 3 places\n"
  );
});
