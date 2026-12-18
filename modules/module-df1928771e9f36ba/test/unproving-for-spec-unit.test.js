"use strict";

const { fvaUnprovingForSpec } = require(
  "../scripts/specification-analysis.js"
);

// @spec specs/artifact-model.md
// @spec modules/module-df1928771e9f36ba/specs/specification-analysis.md
// @proves s-8usccv
// @proves s-l9g0ah
// @proves s-ns2gme
// @proves s-u2lhta
// @proves s-9k2m6d
/* {#ut-vi6hip} */ test( "reports owned tests without counted statements for the spec regardless of their names", () => {
  const sSpecPath = "specs/a.md";
  const aModel = {
    vaCallTest: [
      {
        sPath: "test/unusual.test.js",
        nLine: 4,
        sName: "unlisted-kebab, #t-unknown",
        asOwner: new Set([ sSpecPath ]),
        vaStmtCounted: [{ sPath: "specs/other.md" }]
      },
      {
        sPath: "test/guarded.test.js",
        nLine: 9,
        sName: "guarded-by-a-counted-statement",
        asOwner: new Set([ sSpecPath ]),
        vaStmtCounted: [{ sPath: sSpecPath }]
      },
      {
        sPath: "test/proving.test.js",
        nLine: 14,
        sName: "proves-this-spec",
        asOwner: new Set([ sSpecPath ]),
        vaStmtCounted: [{ sPath: sSpecPath }]
      },
      {
        sPath: "test/other-owner.test.js",
        nLine: 19,
        sName: "ordinary-name",
        asOwner: new Set([ "specs/other.md" ]),
        vaStmtCounted: []
      }
    ]
  };

  expect( fvaUnprovingForSpec( aModel, { sPath: sSpecPath })).toEqual([
    {
      sPath: "test/unusual.test.js",
      nLine: 5,
      sLine: "test/unusual.test.js:5  proves nothing: unlisted-kebab, #t-unknown"
    }
  ]);
});
