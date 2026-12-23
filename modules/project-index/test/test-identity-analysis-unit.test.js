"use strict";

const { fvaTestIdentityBad } = require(
  "../scripts/test-identity-analysis.js"
);

// @proves s-v8artq
// @proves s-4k7p2c
// @proves s-93643t
// @proves s-8efsh0
// @proves s-bnd069
/* {#ut-z9x4qp} */ test(
  "associates explicit test identities and reports unclassified legacy markers",
  () => {
    const aUnitCall = { sKind: "test", nLine: 4, nStart: 40, nEnd: 70 };
    const aIntegrationCall = {
      sKind: "test", nLine: 8, nStart: 80, nEnd: 110
    };
    const aLegacyCall = {
      sKind: "test", nLine: 12, nStart: 120, nEnd: 150
    };
    const aModel = {
      vaTestParsed: [{
        sPath: "test/identities.test.js",
        sSideProblem: null,
        vaCall: [ aUnitCall, aIntegrationCall, aLegacyCall ],
        vaTestIdentity: [
          { sId: "ut-abc123", sKind: "unit", nLine: 5, nStart: 39,
            bWell: true },
          { sId: "it-def456", sKind: "integration", nLine: 9, nStart: 79,
            bWell: true },
          { sId: "t-ghi789", sKind: null, nLine: 13, nStart: 119,
            bWell: true, bLegacy: true }
        ]
      }],
      aLines: { vaImplements: [], vaTestedBy: [] }
    };

    const vaFinding = fvaTestIdentityBad( aModel );

    expect( aModel.vaTestParsed[ 0 ].vaCall.map(( aCall ) => ({
      sTestKind: aCall.sTestKind,
      sUnitId: aCall.sUnitId,
      sIdentity: aCall.vaIdentity[ 0 ]?.sId
    }))).toEqual([
      { sTestKind: "unit", sUnitId: "ut-abc123", sIdentity: "ut-abc123" },
      { sTestKind: "integration", sUnitId: "it-def456", sIdentity: "it-def456" },
      { sTestKind: "unclassified", sUnitId: "t-ghi789", sIdentity: "t-ghi789" }
    ]);
    expect( vaFinding ).toContainEqual(expect.objectContaining({
      sPath: "test/identities.test.js",
      sProblem: "legacy test identity #t-ghi789 requires human kind classification"
    }));
    expect( vaFinding ).toHaveLength( 1 );

    const vaSidecarFinding = fvaTestIdentityBad({ vaTestParsed: [{
      sPath: "test/identities.test.js",
      sPathSidecar: "test/identities.test.js.concord",
      sSideProblem: "invalid unified diff",
      vaCall: [], vaTestIdentity: []
    }] });
    expect( vaSidecarFinding ).toEqual([{
      sPath: "test/identities.test.js.concord", nLine: 1,
      sProblem: "invalid test identity sidecar: invalid unified diff"
    }]);
  }
);

