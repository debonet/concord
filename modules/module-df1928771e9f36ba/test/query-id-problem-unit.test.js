"use strict";

const { fsProblemForId, fsProblemForType } = require(
  "../scripts/query-id-problems.js"
);

// @spec modules/module-df1928771e9f36ba/specs/query-id-problems.md
// @proves s-61yxwb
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

// @proves s-uw3bvf
/* {#ut-qidtyp} */ test( "describes the named type of an id", () => {
  expect( fsProblemForType( "s-wrong", "s" )).toBe(
    "query: s-wrong is a line of type statement (s)\n"
  );
});
