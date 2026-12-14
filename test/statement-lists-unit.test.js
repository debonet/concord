"use strict";

const { fvsSectionStmt } = require(
  "../scripts/diagnostic-report-composition.js"
).faReportComposition();

// @proves s-emmdvh
/* {#ut-1drhfn} */ test( "returns the complete ordered set of statement-list sections", () => {
  const vsSection = fvsSectionStmt({
    vaMarkerBad: [],
    vaUnproved: [],
    vaLinkBad: [],
    vaStale: [],
    vaIncomplete: [],
    vaRemovable: [],
    vaPlaceholder: [],
    vaFenceUnclosed: [],
    vaUnbacked: []
  });

  expect( vsSection.map(( sSection ) => sSection.split( "\n" )[ 0 ])).toEqual([
    "malformed markers and duplicate ids (0):",
    "statements no test proves (0):",
    "link lines that do not resolve (0):",
    "stale links (0):",
    "completeness failures (0):",
    "removable owner lines (0):",
    "placeholders (0):",
    "unclosed fences (0):",
    "unbacked guard lines (0):"
  ]);
});

// @proves s-0yoabr
/* {#ut-gjzui1} */ test( "lists an unbacked guard with source and specification locations", () => {
  const vsSection = fvsSectionStmt({
    vaMarkerBad: [],
    vaUnproved: [],
    vaLinkBad: [],
    vaStale: [],
    vaIncomplete: [],
    vaRemovable: [],
    vaPlaceholder: [],
    vaFenceUnclosed: [],
    vaUnbacked: [{
      sPath: "test/example.test.js",
      nLine: 7,
      nSourceStartLine: 10,
      nSourceEndLine: 14,
      sId: "s-abc123",
      aStmt: { sPath: "specs/example.md" }
    }]
  });

  expect( vsSection.find(( sSection ) => sSection.startsWith(
    "unbacked guard lines"
  ))).toBe(
    "unbacked guard lines (1):\n"
      + "  test/example.test.js:7  lines 10-13  s-abc123  specs/example.md"
  );
});
