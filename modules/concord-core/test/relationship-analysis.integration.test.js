"use strict";

const {
  faCreateAnalysis,
} = require( "../scripts/relationship-analysis.js" );
const { fbInScope } = require( "../scripts/path-scope.js" );
const {
  faStatements: faStatementsDirect
} = require( "../scripts/statement-finding-analysis.js" );
const { fvaUnprovedForModel, fasMarkerSatisfiedOwn } = require(
  "../../project-index/scripts/statement-root-analysis.js"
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

// @proves s-4f83ad
// @proves s-9dx04f
// @proves s-0c4ef8
// @proves s-4a03d8
/* {#it-0q7z9j} */ test( "analysis factory exposes the project analysis operations", () => {
  const aAnalysis = faAnalysisFor({});
  expect( typeof aAnalysis.faAnalysis ).toBe( "function" );
  expect( typeof aAnalysis.faMapForModel ).toBe( "function" );
  const aOwed = { sId: "s-owed" };
  const aRoot = { sId: "s-root" };
  expect( fvaUnprovedForModel(
    [ aOwed, aRoot ], new Set(), new Set([ aRoot ])
  )).toEqual([ aOwed ]);

  const aPointer = { sType: "p", bMalformed: false, vsReasonAttr: [] };
  const aGuidance = { sType: "g", bMalformed: false, vsReasonAttr: [] };
  const aInvalidPointer = {
    sType: "p", bMalformed: false, vsReasonAttr: []
  };
  const aDefinition = { aMarker: { sType: "d" }, bValid: true };
  const aPassedCheck = { aMarker: { sType: "i" }, sStatus: "passed" };
  const asOwn = fasMarkerSatisfiedOwn({ vaMarker: [
    aPointer, aGuidance, aInvalidPointer
  ]}, {
    vaTarget: [{ aMarker: aInvalidPointer, sReason: "invalid" }],
    vaDefinition: [ aDefinition ], vaCheck: [ aPassedCheck ]
  });
  expect( asOwn ).toEqual(new Set([
    aPointer, aGuidance, aDefinition.aMarker, aPassedCheck.aMarker
  ]));

  expect( fbInScope( null, { sPath: "test/a.test.js" })).toBe( true );
  expect( fbInScope(
    new Set([ "test/a.test.js" ]), { sPath: "test/a.test.js" }
  )).toBe( true );
  expect( fbInScope(
    new Set([ "test/a.test.js" ]), { sPath: "test/b.test.js" }
  )).toBe( false );
});

// @proves s-6jnd02
// @proves s-bidtiq
// @proves s-337iwc
// @proves s-d3148c
/* {#it-3d9k4p} */ test( "analysis derives ownership and statement findings as data", () => {
  const faOwnership = jest.fn(() => [ "owned" ]);
  const faStatements = jest.fn(() => [ "statement" ]);
  const aAnalysis = faAnalysisFor({ faOwnership, faStatements });
  const aModel = {
    vaTestParsed: [ "test" ],
    vaSpecParsed: [{ sPath: "specs/example.md" }],
    vaLinkAny: [],
    vaCallTest: [],
    aLines: { vaCodeRef: [] }
  };

  expect( aAnalysis.faAnalysis( aModel )).toEqual({
    aOwnership: [ "owned" ],
    aStmtList: [ "statement" ]
  });
  expect( faOwnership ).toHaveBeenCalledWith(
    aModel.vaTestParsed, new Set([ "specs/example.md" ])
  );
  expect( faStatements ).toHaveBeenCalledWith( aModel );
  expect( aModel.vaSpecParsed ).toEqual([{ sPath: "specs/example.md" }]);

  const aEmptyModel = {
    vaMarker: [],
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map(),
    vaCallTest: [],
    vaSpecParsed: [],
    vaLinkAny: [],
    vaGuard: [],
    vaSideBad: [],
    vaTestParsed: [],
    aRootRefs: { vaList: [], vaInclusion: [] },
    aLines: {
      vaTarget: [], vaDefinition: [], vaFollows: [], vaCheck: [], vaChecks: [],
      vaNoImplementation: [], vaStatusConflict: [], vaNoTestedBy: [],
      vaNoTestUnit: [], vaLegacyTestedBy: [], vaTestedBy: [],
      vaTestIdentityBad: [], vaImplementationIdentityBad: [],
      vaCodeRefBad: [], vaImplements: [], vaCodeRef: [],
      vaNoChecks: [], asMarkerSatisfiedOwn: new Set()
    }
  };
  const aStmtList = faStatementsDirect( aEmptyModel );
  expect( aStmtList.vaStmt ).toEqual([]);
  expect( aStmtList.vaUnitTestStructureBad ).toEqual([]);
  expect( aStmtList.fbSatisfied ).toEqual( expect.any( Function ));
});
