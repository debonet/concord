"use strict";

const { fbCallCoveredBy, fsPlace } = require(
  "../scripts/artifact-model-helpers.js"
);

// @spec modules/module-df1928771e9f36ba/specs/artifact-model-helpers.md
// @proves s-qjfad5
/* {#ut-y95491} */ test( "formats a source location as path and line", () => {
  expect( fsPlace({ sPath: "scripts/example.js", nLine: 7 }))
    .toBe( "scripts/example.js:7" );
});

// @proves s-q4y365
/* {#ut-4a9776} */ test( "reports whether a call contains a statement", () => {
  const aStatement = {};
  const aOtherStatement = {};
  expect( fbCallCoveredBy({ vaStmt: [ aStatement ] }, aStatement )).toBe( true );
  expect( fbCallCoveredBy({ vaStmt: [ aOtherStatement ] }, aStatement )).toBe( false );
  expect( fbCallCoveredBy({ vaStmt: [] }, aStatement )).toBe( false );
});
