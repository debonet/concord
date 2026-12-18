"use strict";

const { faStatements } = require(
  "../scripts/statement-finding-analysis.js"
);

// @spec modules/module-df1928771e9f36ba/specs/statement-finding-analysis.md
// @proves s-5k8w2d
// @proves s-337iwc
// @proves s-d3148c
/* {#ut-r62qa1} */ test( "statement analysis returns its complete findings and marker errors", () => {
  const aStatement = {
    sType: "s", sId: "s-example", sPath: "specs/example.md", nLine: 2,
    sText: "A statement.", bMalformed: false, bPlaceholder: false,
    vsReasonAttr: []
  };
  const aMalformed = {
    sType: "s", sId: null, sPath: "specs/example.md", nLine: 3,
    sToken: "{#s-invalid}", sText: "Invalid marker.", bMalformed: true,
    sReasonMalformed: "malformed marker", bPlaceholder: false,
    vsReasonAttr: []
  };
  const aNoImplementation = { sId: "s-unimplemented" };
  const aLines = {
    vaTarget: [], vaDefinition: [], vaFollows: [], vaCheck: [], vaChecks: [],
    vaNoImplementation: [ aNoImplementation ],
    vaStatusConflict: [], vaNoTestedBy: [],
    vaNoTestUnit: [], vaLegacyTestedBy: [], vaTestedBy: [],
    vaTestIdentityBad: [], vaImplementationIdentityBad: [], vaCodeRefBad: [],
    vaImplements: [], vaCodeRef: [], vaNoChecks: [],
    asMarkerSatisfiedOwn: new Set()
  };
  const aModel = {
    vaMarker: [ aStatement, aMalformed ],
    vaSpecParsed: [], vaSideBad: [], vaCallTest: [],
    vaTestParsed: [{
      sPath: "test/example.test.js",
      vaCall: [{
        sKind: "test", sTestKind: "unit", sUnitId: "ut-unlinked",
        nFirstLine: 17
      }]
    }],
    vaLinkAny: [], vaGuard: [],
    avaMarkerForId: new Map([[ "s-example", [ aStatement ] ]]),
    avaMarkerForBody: new Map(),
    aRootRefs: { vaList: [], vaInclusion: [] }, aLines
  };

  const aOut = faStatements( aModel );
  expect( Object.keys( aOut ).sort()).toEqual([
    "fbSatisfied", "vaArch", "vaCodeRefBad", "vaDangling", "vaFenceUnclosed",
    "vaFollowsBad", "vaImplementationIdentityBad", "vaImplements",
    "vaIncomplete", "vaLegacyTestedBy", "vaLegacyTestUnit", "vaLinkBad",
    "vaMarkerBad", "vaNoCode", "vaNoImplementation", "vaNoTestedBy",
    "vaNoTestUnit", "vaObsoleteSpec", "vaPlaceholder", "vaProblem",
    "vaRederive", "vaRoot", "vaRootBad", "vaRuling", "vaSideBad", "vaStale",
    "vaStaleSibling", "vaStatusConflict", "vaStmt", "vaSupersessionBad",
    "vaTestIdentityBad", "vaUnderived", "vaUnbacked", "vaUncited", "vaUnproved",
    "vaUnstamped", "vaUnused", "vaUnitTestStructureBad"
  ].sort());
  expect( aOut.vaStmt ).toEqual([ aStatement ]);
  expect( aOut.vaNoImplementation ).toEqual([ aNoImplementation ]);
  expect( aOut.vaMarkerBad ).toEqual([{
    sPath: "specs/example.md", nLine: 3, sText: "{#s-invalid}",
    sReason: "malformed marker", sId: null
  }]);
  expect( aOut.vaUnitTestStructureBad ).toEqual([{
    sPath: "test/example.test.js", nLine: 17,
    sProblem: "unit test #ut-unlinked must name exactly one implementation region; found 0"
  }]);
  expect( aOut.fbSatisfied ).toEqual( expect.any( Function ));
});
