"use strict";

const { faCreateAnalysis } = require(
  "../scripts/relationship-analysis.js"
);

const faAnalysisFor = ( aOverrides = {}) => faCreateAnalysis({
  faOwnership: jest.fn(() => [ "owned" ]),
  faStatements: jest.fn(() => [ "statement" ]),
  fasIdStmtForSpec: () => new Set(),
  fasPathNaming: () => [],
  fasPathLinking: () => [],
  faStatementsScoped: () => ({ vaStmt: [] }),
  faOwnershipScoped: () => ({}),
  fbCompleteSpec: () => false,
  faUnlinkedForCalls: () => ({}),
  fbInScope: () => true,
  faObsLists: () => ({}),
  ...aOverrides
});

// @spec modules/module-df1928771e9f36ba/specs/relationship-analysis.md
// @proves s-6jnd02
// @proves s-cf834b
// @proves s-a3fn9p
/* {#ut-ihdxlr} */ test( "analysis maps the supplied model for one spec", () => {
  const aOwnershipScoped = {
    vsPathNoOwner: [ "path-without-owner" ],
    vaUnresolved: [ "unresolved" ],
    vaRemovable: [ "removable" ]
  };
  const aStatementList = Object.fromEntries([
    "vaSupersessionBad", "vaObsoleteSpec", "vaDangling", "vaUnused",
    "vaUnderived", "vaRuling", "vaFollowsBad", "vaUncited", "vaNoCode",
    "vaNoImplementation", "vaStatusConflict", "vaNoTestedBy",
    "vaNoTestUnit", "vaLegacyTestedBy", "vaLegacyTestUnit",
    "vaTestIdentityBad", "vaImplementationIdentityBad", "vaCodeRefBad",
    "vaSideBad", "vaImplements", "vaProblem", "fbSatisfied", "vaStmt",
    "vaRootBad", "vaRoot", "vaArch", "vaRederive", "vaUnstamped",
    "vaMarkerBad", "vaUnproved", "vaLinkBad", "vaStale", "vaUnbacked",
    "vaStaleSibling", "vaIncomplete", "vaPlaceholder", "vaFenceUnclosed",
    "vaUnitTestStructureBad"
  ].map(( sField ) => [ sField, [ sField ] ]));
  const faStatementsScoped = jest.fn(() => aStatementList);
  const faOwnershipScoped = jest.fn(() => aOwnershipScoped);
  const fbCompleteSpec = jest.fn(() => true);
  const faUnlinkedForCalls = jest.fn(() => ({
    cTestRead: 2, cUnlinked: 1, vaUnlinkedFile: [{ sPath: "test/a.js", c: 1 }]
  }));
  const faObsLists = jest.fn(() => ({
    bObs: true, vaObsBad: [ "bad-observation" ],
    vaCitationDangling: [ "dangling-citation" ], vaObsLike: [ "observation-like" ],
    vaObservationUnscoped: [ "whole-project-only" ]
  }));
  const fasIdStmtForSpec = jest.fn(() => new Set([ "s-in-spec" ]));
  const fasPathNaming = jest.fn(() => [ "test/named.js" ]);
  const fasPathLinking = jest.fn(() => [ "test/linked.js" ]);
  const fInScope = jest.fn(( asPathScope, aEntry ) => (
    asPathScope === null || asPathScope.has( aEntry.sPath )
  ));
  const aAnalysis = faAnalysisFor({
    fasIdStmtForSpec, fasPathNaming, fasPathLinking, faStatementsScoped,
    faOwnershipScoped, fbCompleteSpec, faUnlinkedForCalls, faObsLists,
    fbInScope: fInScope
  });
  const aModel = {
    vaTestParsed: [{ sPath: "test/named.js" }],
    vaSpecParsed: [{ sPath: "specs/example.md" }],
    vaLinkAny: [{ sId: "s-in-spec" }],
    vaCallTest: [
      { sPath: "test/named.js" }, { sPath: "test/linked.js" },
      { sPath: "test/outside.js" }
    ],
    aLines: { vaCodeRef: [
      { sReason: null, bFileWide: true, sId: "s-in-spec" },
      { sReason: "unresolved", bFileWide: true, sId: "s-in-spec" },
      { sReason: null, bFileWide: false, sId: "s-in-spec" },
      { sReason: null, bFileWide: true, sId: "s-outside" }
    ] }
  };
  const aSummary = aAnalysis.faAnalysis( aModel );
  const aScoped = aAnalysis.faMapForModel( aModel, aSummary, "specs/example.md" );

  expect( aScoped ).toMatchObject({
    ...aOwnershipScoped, ...aStatementList,
    vaFileWide: [{ sReason: null, bFileWide: true, sId: "s-in-spec" }],
    bScoped: true, bComplete: true,
    cTestRead: 2, cUnlinked: 1,
    vaUnlinkedFile: [{ sPath: "test/a.js", c: 1 }],
    bObs: true, vaObsBad: [ "bad-observation" ],
    vaCitationDangling: [ "dangling-citation" ], vaObsLike: [ "observation-like" ],
    vaObservationUnscoped: [ "whole-project-only" ]
  });
  expect( faStatementsScoped ).toHaveBeenCalledWith(
    [ "statement" ], {
      sPathSpec: "specs/example.md", asIdStmt: new Set([ "s-in-spec" ]),
      asPathTest: new Set([ "test/named.js", "test/linked.js" ])
    }, aModel
  );
  expect( faUnlinkedForCalls ).toHaveBeenCalledWith([
    { sPath: "test/named.js" }, { sPath: "test/linked.js" }
  ]);
  expect( fInScope ).toHaveBeenCalledTimes( 3 );
});

// @spec modules/module-df1928771e9f36ba/specs/relationship-analysis.md
// @proves s-4f83ad
// @proves s-9dx04f
// @proves s-q8n4cz
/* {#ut-4cy8n9} */ test( "analysis factory composes its provider boundaries", () => {
  const aProviders = Object.fromEntries([
    "faOwnership", "faStatements", "fasIdStmtForSpec", "fasPathNaming",
    "fasPathLinking", "faStatementsScoped", "faOwnershipScoped",
    "fbCompleteSpec", "faUnlinkedForCalls", "fbInScope", "faObsLists"
  ].map(( sName ) => [ sName, jest.fn() ]));
  aProviders.faOwnership.mockReturnValue([ "ownership" ]);
  aProviders.faStatements.mockReturnValue({ sList: "statements" });
  aProviders.fasIdStmtForSpec.mockReturnValue(new Set([ "s-a" ]));
  aProviders.fasPathNaming.mockReturnValue([ "test/named.test.js" ]);
  aProviders.fasPathLinking.mockReturnValue([ "test/linked.test.js" ]);
  aProviders.faStatementsScoped.mockReturnValue({ sStatementsScoped: true });
  aProviders.faOwnershipScoped.mockReturnValue({ sOwnershipScoped: true });
  aProviders.fbCompleteSpec.mockReturnValue( true );
  aProviders.faUnlinkedForCalls.mockReturnValue({ cUnlinked: 0 });
  aProviders.fbInScope.mockReturnValue( true );
  aProviders.faObsLists.mockReturnValue({ bObservations: true });
  const aFactory = faCreateAnalysis( aProviders );
  expect( Object.keys( aFactory ).sort())
    .toEqual([ "faAnalysis", "faMapForModel" ]);

  const aModel = {
    vaTestParsed: [{ sPath: "test/owned.test.js" }],
    vaSpecParsed: [{ sPath: "specs/a.md" }], vaLinkAny: [],
    vaCallTest: [{ sPath: "test/owned.test.js" }],
    aLines: { vaCodeRef: [] }
  };
  const aAnalysis = aFactory.faAnalysis( aModel );
  expect( aAnalysis ).toEqual({
    aOwnership: [ "ownership" ], aStmtList: { sList: "statements" }
  });
  expect( aProviders.faStatements ).toHaveBeenCalledWith( aModel );
  const aMap = aFactory.faMapForModel( aModel, aAnalysis, "specs/a.md" );
  expect( aMap ).toMatchObject({
    sStatementsScoped: true, sOwnershipScoped: true,
    bScoped: true, bComplete: true, cUnlinked: 0, bObservations: true
  });
  expect( aProviders.faStatementsScoped ).toHaveBeenCalledWith(
    aAnalysis.aStmtList,
    { sPathSpec: "specs/a.md", asIdStmt: new Set([ "s-a" ]),
      asPathTest: new Set([ "test/named.test.js", "test/linked.test.js" ]) },
    aModel
  );
  expect( aProviders.faUnlinkedForCalls ).toHaveBeenCalledWith(
    aModel.vaCallTest
  );
});

// @spec modules/module-df1928771e9f36ba/specs/relationship-analysis.md
// @proves s-6jnd02
// @proves s-bidtiq
// @proves s-cf834b
/* {#ut-r25m6b} */ test( "analysis returns ownership and statement findings from its providers", () => {
  const faOwnership = jest.fn(() => [ "owned" ]);
  const faStatements = jest.fn(() => [ "statements" ]);
  const aAnalysis = faAnalysisFor({ faOwnership, faStatements });
  const aModel = {
    vaTestParsed: [ "test" ],
    vaSpecParsed: [{ sPath: "specs/a.md" }, { sPath: "specs/b.md" }]
  };

  expect( aAnalysis.faAnalysis( aModel )).toEqual({
    aOwnership: [ "owned" ], aStmtList: [ "statements" ]
  });
  expect( faOwnership ).toHaveBeenCalledWith(
    aModel.vaTestParsed, new Set([ "specs/a.md", "specs/b.md" ])
  );
  expect( faStatements ).toHaveBeenCalledWith( aModel );
});

