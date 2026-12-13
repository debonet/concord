"use strict";

const { fvaLikeForLine } = require(
  "../scripts/spec-map-observations-rules.js"
);

// @proves s-q5c85w
/* {#ut-bg3ne3} */ test( "matches observation dates and words with exact boundaries", () => {
  const aFile = { sPath: "AGENTS.md" };
  expect( fvaLikeForLine(
    aFile, "Seen 2026-10-30: FLAKE, flaky, red once", 4
  )).toEqual([{
    sPath: "AGENTS.md",
    nLine: 5,
    sLine: "AGENTS.md:5  2026-10-30, FLAKE, flaky, red once"
  }]);
  expect( fvaLikeForLine(
    aFile, "12026-10-30 2026-10-301 flakiness red oncey", 5
  )).toEqual([]);
  expect( fvaLikeForLine( aFile, "A plain line", 6 )).toEqual([]);
});
