"use strict";

const { faCreateTestProofResolution } = require(
  "../scripts/test-proof-resolution.js"
);

// @proves s-0e75fk
// @proves s-svtfjm
// @proves s-1yuomz
/* {#ut-autxfj} */ test( "backs only statements named by linked test calls", () => {
  const aLinked = { sId: "s-linked", sType: "s", sHash: "hash" };
  const aUnbacked = { sId: "s-unbacked", sType: "s", sHash: "hash" };
  const aLink = {
    bWell: true, bGuard: false, sPart: null, sId: aLinked.sId, sHash: "",
    nLine: 1, nRegionStart: 0, nRegionEnd: 100
  };
  const aLinkedGuard = {
    bWell: true, bGuard: true, sPart: null, sId: aLinked.sId, sHash: "",
    nLine: 2, nRegionStart: 0, nRegionEnd: 100
  };
  const aUnbackedGuard = {
    bWell: true, bGuard: true, sPart: null, sId: aUnbacked.sId, sHash: "",
    nLine: 3, nRegionStart: 0, nRegionEnd: 100
  };
  const aDescribe = {
    sKind: "describe", sName: "outer", nStart: 0, nEnd: 100, nLine: 0
  };
  const aLinkedCall = {
    sKind: "test", sName: "linked", nStart: 10, nEnd: 20, nLine: 1
  };
  const aEmptyCall = {
    sKind: "test", sName: "empty", nStart: 30, nEnd: 40, nLine: 2
  };
  const fTestSourceRelations = ({ aTestUnits, aProofGroups }) => ({
    vaTestProofRelation: aProofGroups.map(( aGroup ) => ({
      aTestUnit: aTestUnits[ 0 ], aGroup
    })),
    vaTestImplementationRelation: []
  });
  const { fvaTestResolved } = faCreateTestProofResolution({
    faParseTest: () => ({
      sPath: "test/id-backed.test.js",
      sText: "describe\ntest\ntest\n",
      vaLink: [ aLink, { ...aLink } ],
      vaGuard: [ aLinkedGuard, aUnbackedGuard ],
      vaImplements: [],
      vaCall: [ aDescribe, aLinkedCall, aEmptyCall ],
      vaTestIdentity: [],
      vaOwner: []
    }),
    fTestSourceRelations
  });
  const [ aResolved ] = fvaTestResolved([{
    sPath: "test/id-backed.test.js", sText: ""
  }], {
    avaMarkerForId: new Map([
      [ aLinked.sId, [ aLinked ] ], [ aUnbacked.sId, [ aUnbacked ] ]
    ]),
    avaMarkerForBody: new Map()
  });

  expect( aResolved.vaGuard.map(( aGuard ) => [
    aGuard.sId, aGuard.bBacked
  ])).toEqual([
    [ aLinked.sId, true ], [ aUnbacked.sId, false ]
  ]);
  expect( aResolved.vaCall[ 1 ].vaStmt ).toEqual([ aLinked ]);
  expect( aResolved.vaCall[ 1 ].vaStmtCounted ).toEqual([ aLinked ]);
  expect( aResolved.vaCall[ 2 ].vaStmtCounted ).toEqual([ aLinked ]);
});
