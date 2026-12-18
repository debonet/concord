"use strict";

const { faStatementsScoped } = require(
  "../scripts/statement-finding-analysis.js"
);

// @spec modules/module-df1928771e9f36ba/specs/statement-finding-analysis.md
// @proves s-5k8w2d
// @proves s-c3fd10
// @proves s-9ab4xw
// @proves s-k3m72a
// @proves s-p6t1zy
// @proves s-8fq5cn
// @proves s-7x4m2q
// @proves s-3n9b5v
/* {#ut-4pyp3n} */ test( "scopes statement diagnostics and references to the requested spec", () => {
  const sPath = "specs/selected.md";
  const sOther = "specs/other.md";
  const aSelected = { sPath };
  const aOther = { sPath: sOther };
  const aSelectedMarker = { sPath, sId: "s-selected" };
  const aOtherMarker = { sPath: sOther, sId: "s-other" };
  const aRootByConclusion = {
    sPath: sOther, vaConclusion: [{ aMarker: aSelectedMarker }]
  };
  const aRootInSelectedSpec = {
    sPath, vaConclusion: [{ aMarker: aOtherMarker }]
  };
  const aSelectedStaleRef = {
    sPath, aRef: { aTarget: aOtherMarker }
  };
  const aReDeriveByTarget = {
    sPath: sOther, aRef: { aTarget: aSelectedMarker }
  };
  const aSelectedImpl = {
    sPathCode: "src/selected.js", sId: "s-selected",
    nSourceStartLine: 10, nSourceEndLine: 20
  };
  const aStmtList = {
    vaStmt: [ aSelected, aOther ],
    vaRootBad: [ aSelected, aOther ],
    vaRoot: [ aSelected, aRootByConclusion, aRootInSelectedSpec, {
      sPath: sOther, vaConclusion: [{ aMarker: aOtherMarker }]
    }],
    vaArch: [ { sPath }, { sPath: sOther } ],
    vaArch: [ aSelected, aOther ],
    vaRederive: [ aSelectedStaleRef, aReDeriveByTarget, {
      sPath: sOther, aRef: { aTarget: aOtherMarker }
    }],
    vaUnstamped: [ aSelected, aOther ],
    vaMarkerBad: [ aSelectedMarker, aOtherMarker ],
    vaSupersessionBad: [ aSelectedMarker ],
    vaObsoleteSpec: [ aSelected, aOther ],
    vaUnproved: [ aSelected, aOther ],
    vaLinkBad: [ { sPath: "test/selected.test.js" },
      { sPath: "test/other.test.js" }],
    vaStale: [
      { aStmt: aSelected, sPath: "test/selected.test.js" },
      { aStmt: aOther, sPath: "test/selected.test.js" },
      { aStmt: aOther, sPath: "test/other.test.js" }
    ],
    vaUnbacked: [ { aStmt: aSelected }, { aStmt: aOther }],
    vaStaleSibling: [],
    vaIncomplete: [ { sPathSpec: sPath }, { sPathSpec: sOther }],
    vaPlaceholder: [ aSelected, aOther ],
    vaFenceUnclosed: [ aSelected, aOther ],
    vaDangling: [ aSelected, aOther ],
    vaUnused: [ aSelected, aOther ],
    vaUnderived: [ aSelected, aOther ],
    vaRuling: [ aSelected, aOther ],
    vaFollowsBad: [ { sPathNamed: sPath }, { sPathNamed: sOther }],
    vaUncited: [ aSelected, aOther ],
    vaNoCode: [ aSelected, aOther ],
    vaNoImplementation: [ aSelected, aOther ],
    vaStatusConflict: [ { aMarker: aSelectedMarker },
      { aMarker: aOtherMarker }],
    vaNoTestedBy: [{ sPath: "src/selected.js" },
      { sPath: "src/unrelated.js" }],
    vaNoTestUnit: [{ sId: "s-selected" }, { sId: "s-other" }],
    vaFileWide: [],
    vaLegacyTestedBy: [
      { sPathCode: "src/selected.js", nSourceStartLine: 14,
        nSourceEndLine: 15 },
      { sPathCode: "src/other.js", nSourceStartLine: 14,
        nSourceEndLine: 15 },
      { sPathCode: "src/selected.js", nSourceStartLine: 21,
        nSourceEndLine: 22 }
    ],
    vaLegacyTestUnit: [
      { sTestPath: "test/selected.test.js" },
      { sTestPath: "test/other.test.js" }
    ],
    vaTestIdentityBad: [
      { sPath: "test/selected.test.js" },
      { sPath: "test/other.test.js" }
    ],
    vaUnitTestStructureBad: [
      { sPath: "test/selected.test.js" },
      { sPath: "test/other.test.js" }
    ],
    vaImplementationIdentityBad: [{ sPath: "src/global.js" }],
    vaSideBad: [],
    vaCodeRefBad: [
      { sId: null }, { sId: "s-selected" }, { sId: "s-other" }
    ],
    vaProblem: [ aSelected, aOther ]
  };
  const aModel = {
    aLines: {
      vaImplements: [ aSelectedImpl, {
        sPathCode: "src/other.js", sId: "s-other",
        nSourceStartLine: 10, nSourceEndLine: 20
      }],
      vaCodeRef: [
        { sReason: null, bFileWide: true, sId: "s-selected" },
        { sReason: null, bFileWide: true, sId: "s-other" }
      ]
    }
  };
  const aScoped = faStatementsScoped(
    aStmtList,
    { sPathSpec: sPath, asIdStmt: new Set([ "s-selected" ]),
      asPathTest: new Set([ "test/selected.test.js" ]) },
    aModel
  );

  expect( aScoped.vaStmt ).toEqual([ aSelected ]);
  expect( aScoped.vaRoot ).toEqual([
    aSelected, aRootByConclusion, aRootInSelectedSpec
  ]);
  expect( aScoped.vaRederive ).toEqual([
    aSelectedStaleRef, aReDeriveByTarget
  ]);
  expect( aScoped.vaArch ).toEqual([{ sPath }]);
  for( const sKey of [
    "vaRootBad", "vaArch", "vaUnstamped", "vaObsoleteSpec", "vaUnproved",
    "vaPlaceholder", "vaFenceUnclosed", "vaDangling", "vaUnused",
    "vaUnderived", "vaRuling", "vaUncited", "vaNoCode",
    "vaNoImplementation", "vaProblem"
  ]){
    expect( aScoped[ sKey ]).toEqual([ aSelected ]);
  }
  expect( aScoped.vaMarkerBad ).toEqual([ aSelectedMarker ]);
  expect( aScoped.vaLinkBad ).toEqual([{ sPath: "test/selected.test.js" }]);
  expect( aScoped.vaStale ).toEqual([
    { aStmt: aSelected, sPath: "test/selected.test.js" }
  ]);
  expect( aScoped.vaUnbacked ).toEqual([{ aStmt: aSelected }]);
  expect( aScoped.vaStaleSibling ).toEqual([
    { aStmt: aOther, sPath: "test/selected.test.js" }
  ]);
  expect( aScoped.vaIncomplete ).toEqual([{ sPathSpec: sPath }]);
  expect( aScoped.vaFollowsBad ).toEqual([{ sPathNamed: sPath }]);
  expect( aScoped.vaStatusConflict ).toEqual([
    { aMarker: aSelectedMarker }
  ]);
  expect( aScoped.vaNoTestedBy ).toEqual([{ sPath: "src/selected.js" }]);
  expect( aScoped.vaNoTestUnit ).toEqual([{ sId: "s-selected" }]);
  expect( aScoped.vaFileWide ).toEqual([
    { sReason: null, bFileWide: true, sId: "s-selected" }
  ]);
  expect( aScoped.vaLegacyTestedBy ).toEqual([
    { sPathCode: "src/selected.js", nSourceStartLine: 14,
      nSourceEndLine: 15 }
  ]);
  expect( aScoped.vaLegacyTestUnit ).toEqual([
    { sTestPath: "test/selected.test.js" }
  ]);
  expect( aScoped.vaTestIdentityBad ).toEqual([
    { sPath: "test/selected.test.js" }
  ]);
  expect( aScoped.vaUnitTestStructureBad ).toEqual([
    { sPath: "test/selected.test.js" }
  ]);
  expect( aScoped.vaImplementationIdentityBad ).toEqual([
    { sPath: "src/global.js" }
  ]);
  expect( aScoped.vaCodeRefBad ).toEqual([
    { sId: null }, { sId: "s-selected" }
  ]);
  expect( aScoped.vaSupersessionBad ).toBe( aStmtList.vaSupersessionBad );

  expect( faStatementsScoped( aStmtList, null, aModel )).toBe( aStmtList );
});

// @proves s-c3fd10
/* {#ut-h706by} */ test( "keeps all diagnostics in a whole-tree report", () => {
  const aStmtList = {
    vaStmt: [{ sId: "s-first" }, { sId: "s-second" }],
    vaUnbacked: [{ sId: "s-first" }]
  };

  expect( faStatementsScoped( aStmtList, null, {})).toBe( aStmtList );
  expect( aStmtList.vaStmt ).toHaveLength( 2 );
  expect( aStmtList.vaUnbacked ).toHaveLength( 1 );
});
