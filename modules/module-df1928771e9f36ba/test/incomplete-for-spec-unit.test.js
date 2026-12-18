"use strict";

const { fvaIncompleteForSpec } = require(
  "../scripts/specification-analysis.js"
);

// @spec specs/artifact-model.md
// @spec modules/module-df1928771e9f36ba/specs/specification-analysis.md
// @proves s-u2lhta
// @proves s-9k2m6d
/* {#ut-srkkqm} */ test( "spec incompleteness aggregates unmarked, placeholder, and unproving findings", () => {
  const sPath = "specs/complete.md";
  const aSpec = {
    sPath,
    vaUnmarked: [{ sPath, nLine: 5, sWords: "an unmarked rule" }],
    vaMarker: [{
      sPath, nLine: 8, sText: "The placeholder rule holds.",
      bPlaceholder: true, bMalformed: false
    }]
  };
  const aCall = {
    asOwner: new Set([ sPath ]),
    vaStmtCounted: [],
    sPath: "test/complete.test.js",
    nLine: 11,
    sName: "unlinked test"
  };

  expect( fvaIncompleteForSpec({ vaCallTest: [ aCall ] }, aSpec ))
    .toEqual([
      {
        sPath, nLine: 5,
        sLine: "specs/complete.md:5  unmarked: an unmarked rule"
      },
      {
        sPath, nLine: 8,
        sLine: "specs/complete.md:8  placeholder: The placeholder rule holds."
      },
      {
        sPath: "test/complete.test.js", nLine: 12,
        sLine: "test/complete.test.js:12  proves nothing: unlinked test"
      }
    ]);
  expect( fvaIncompleteForSpec({ vaCallTest: [] }, {
    sPath, vaUnmarked: [], vaMarker: []
  })).toEqual([]);
});
