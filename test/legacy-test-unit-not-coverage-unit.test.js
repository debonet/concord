"use strict";

const { fvaNoUnitCoverage } = require(
  "../scripts/unit-coverage-analysis.js"
);

// @proves s-4q8m2v
// @proves s-7v1c5p
// @proves s-4w8ezi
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

// @proves s-4q8m2v
// @proves s-7v1c5p
// @proves s-v7zzs5
/* {#ut-z8k31n} */ test(
  "an unresolved legacy test identity does not satisfy unit coverage", () => {
  const aImpl = {
    sPath: "src/a.js", sId: "s-aaaaaa",
    nSourceStartLine: 1, nSourceEndLine: 4
  };
  const aUnresolvedRef = {
    sPathCode: "src/a.js",
    sTestPath: "test/a.test.js",
    sTarget: "#t-old001",
    sTestUnitId: null,
    sTestKind: "unclassified",
    nSourceStartLine: 1,
    nSourceEndLine: 4
  };
  const aLegacyTest = {
    sPath: "test/a.test.js",
    vaCall: [{
      sUnitId: null,
      sTestKind: "unclassified",
      vaStmt: [{ sId: "s-aaaaaa" }]
    }]
  };

  expect( fvaNoUnitCoverage({ vaTestParsed: [ aLegacyTest ]}, {
    vaImplements: [ aImpl ], vaTestedBy: [ aUnresolvedRef ]
  })).toEqual([ aImpl ]);
});

// @proves s-7v1c5p
// @proves s-4w8ezi
/* {#ut-c6p9x2} */ test(
  "a legacy unit link does not satisfy unit coverage after kind classification", () => {
  const aImpl = {
    sPath: "src/a.js", sId: "s-aaaaaa",
    nSourceStartLine: 1, nSourceEndLine: 4
  };
  const aLegacyRef = {
    sPathCode: "src/a.js",
    sTestPath: "test/a.test.js",
    sTestUnitId: "t-abc123",
    sTestKind: "unit",
    bLegacyTestUnit: true,
    nSourceStartLine: 1,
    nSourceEndLine: 4
  };
  const aLegacyTest = {
    sPath: "test/a.test.js",
    vaCall: [{
      sUnitId: "t-abc123",
      sTestKind: "unit",
      vaStmt: [{ sId: "s-aaaaaa" }]
    }]
  };

  expect( fvaNoUnitCoverage({ vaTestParsed: [ aLegacyTest ]}, {
    vaImplements: [ aImpl ], vaTestedBy: [ aLegacyRef ]
  })).toEqual([ aImpl ]);
});

// @proves s-4q8m2v
// @proves s-7v1c5p
// @proves s-l3t1bu
/* {#ut-84p8og} */ test(
  "integration links can span implementation regions but do not satisfy unit coverage", () => {
  const aImplA = { sPath: "src/a.js", sId: "s-a", nSourceStartLine: 1,
    nSourceEndLine: 4 };
  const aImplB = { sPath: "src/b.js", sId: "s-b", nSourceStartLine: 1,
    nSourceEndLine: 4 };
  const aIntegration = {
    sPath: "test/a.test.js",
    vaCall: [{
      sUnitId: "it-aaaaaa", sTestKind: "integration",
      vaStmt: [{ sId: "s-a" }, { sId: "s-b" }]
    }]
  };
  const aLines = {
    vaImplements: [ aImplA, aImplB ],
    vaTestedBy: [
      { sPathCode: "src/a.js", sTestPath: "test/a.test.js",
        sTestUnitId: "it-aaaaaa", sTestKind: "integration",
        nSourceStartLine: 1, nSourceEndLine: 4 },
      { sPathCode: "src/b.js", sTestPath: "test/a.test.js",
        sTestUnitId: "it-aaaaaa", sTestKind: "integration",
        nSourceStartLine: 1, nSourceEndLine: 4 }
    ]
  };

  expect( fvaNoUnitCoverage({ vaTestParsed: [ aIntegration ]}, aLines ))
    .toEqual([ aImplA, aImplB ]);

  const aUnitTest = {
    ...aIntegration,
    vaCall: [{ ...aIntegration.vaCall[ 0 ], sUnitId: "ut-aaaaaa",
      sTestKind: "unit" }]
  };
  expect( fvaNoUnitCoverage({ vaTestParsed: [ aUnitTest ]}, {
    vaImplements: [ aImplA ],
    vaTestedBy: [{ ...aLines.vaTestedBy[ 0 ], sTestUnitId: "ut-aaaaaa",
      sTestKind: "unit" }]
  })).toEqual([]);
});
