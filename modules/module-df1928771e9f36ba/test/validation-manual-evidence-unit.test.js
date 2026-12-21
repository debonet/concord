"use strict";

const { fvaLineForManualChecks } = require(
  "../scripts/validation-manual-evidence.js"
);

// @proves s-4d7ac2
// @proves s-4d7ac3
// @proves s-047d34
/* {#ut-hchck1} */ test( "every interactive check without a current pass blocks validation", () => {
  const aModel = { aLines: { vaCheck: [
    { sStatus: "passed", aMarker: { sPath: "spec/a.md", nLine: 2, sId: "i-ok" }},
    { sStatus: "stale", aMarker: { sPath: "spec/a.md", nLine: 3, sId: "i-old" }},
    { sStatus: "unchecked", aMarker: { sPath: "spec/b.md", nLine: 4, sId: "i-new" }}
  ]}};
  expect( fvaLineForManualChecks( aModel )).toEqual([
    { sLine: "(29) spec/a.md:2  #i-ok is passed", bRefuses: false },
    { sLine: "(29) spec/a.md:3  #i-old is stale; record a current pass with concord query --pass <id> --note <evidence>", bRefuses: true },
    { sLine: "(29) spec/b.md:4  #i-new is unchecked; record a current pass with concord query --pass <id> --note <evidence>", bRefuses: true }
  ]);
});
