"use strict";

const { fvaNoUnitCoverage } = require( "../scripts/spec-map-index.js" );

// @proves s-4w8ezi
// @proves s-v7zzs5
/* {#ut-d7vib1} */ test( "unclassified legacy test identity does not satisfy unit coverage", () => {
  const aImpl = {
    sPath: "src/a.js", sId: "s-aaaaaa",
    nSourceStartLine: 1, nSourceEndLine: 4
  };
  const aLegacyRef = {
    sPathCode: "src/a.js",
    sTestPath: "test/a.test.js",
    sTestUnitId: "t-abc123",
    sTestKind: "unclassified",
    bLegacyTestUnit: true,
    nSourceStartLine: 1,
    nSourceEndLine: 4
  };
  const aLegacyTest = {
    sPath: "test/a.test.js",
    vaCall: [{
      sUnitId: "t-abc123",
      sTestKind: "unclassified",
      vaStmt: [{ sId: "s-aaaaaa" }]
    }]
  };

  expect( fvaNoUnitCoverage({ vaTestParsed: [ aLegacyTest ]}, {
    vaImplements: [ aImpl ], vaTestedBy: [ aLegacyRef ]
  })).toEqual([ aImpl ]);
});
