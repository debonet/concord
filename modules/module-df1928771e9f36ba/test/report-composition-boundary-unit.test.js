"use strict";

const fs = require( "node:fs" );
const path = require( "node:path" );
const sPathComposition = path.join(
  __dirname, "../scripts/diagnostic-report-composition.js"
);
const sCompositionSource = fs.readFileSync( sPathComposition, "utf8" );

// @spec specs/command-architecture.md
// @proves s-k4md8p
// @proves s-76jlkx
// @proves s-ua0rth
/* {#ut-5ynag2} */ test( "report composition imports diagnostic sections directly", () => {
  expect( sCompositionSource ).toMatch(
    /require\(\s*"\.\/diagnostic-sections\.js"\s*\)/
  );
});

// @spec modules/module-df1928771e9f36ba/artifact-model/specs/concord-core/artifact-model.md
// @proves s-cbasgi
/* {#ut-9c7m2v} */ test( "implementation identity diagnostics format their location and retain the affected entry", () => {
  const { faReportComposition } = require(
    "../scripts/diagnostic-report-composition.js"
  );
  const aEntry = {
    sPath: "src/worker.js", nLine: 12,
    sProblem: "duplicate implementation-group identity",
    aGroup: { nStartLine: 4, nEndLine: 18 }
  };
  const aList = faReportComposition().aListImplementationIdentityBad;
  expect( aList.fsLine( aEntry )).toBe(
    "src/worker.js:12  duplicate implementation-group identity"
  );
  expect( aList.faPlace( aEntry )).toBe( aEntry );
});
