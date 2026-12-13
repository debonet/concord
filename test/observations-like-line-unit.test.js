"use strict";

const { fvaLikeForLine } = require(
  "../scripts/spec-map-observations-rules.js"
);

// @proves s-k7m8d0
/* {#ut-l1cyvy} */ test( "ruling text is excluded from observation-like lines", () => {
  const aFile = { sPath: "AGENTS.md" };
  expect( fvaLikeForLine(
    aFile, "* RULING (CEO) 2026-10-30: flaky", 8
  )).toEqual([]);
  expect( fvaLikeForLine(
    aFile, "* `RULING (architect)` 2026-10-30: red once", 9
  )).toEqual([]);
});
