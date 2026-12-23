"use strict";

// @proves s-9up8ca
// @proves s-v0q6n1
// @proves s-k8t2pc
// @proves s-g2t7n4
// @proves s-r6j3cp
const {
  faCreateTestProofResolution
} = require( "../../project-index/scripts/test-proof-resolution.js" );

const aStatement = {
  sId: "s-abc123", sType: "s", sHash: "current", sPath: "specs/a.md"
};

const aIndex = () => ({
  avaMarkerForId: new Map([[ aStatement.sId, [ aStatement ] ]]),
  avaMarkerForBody: new Map()
});

const aProof = () => ({
  bWell: true, sId: aStatement.sId, sHash: "", sPart: null, bGuard: false,
  nLine: 1, nRegionStart: 0, nRegionEnd: 20
});

const aParsedTest = () => ({
  sPath: "test/example.test.js",
  sText: "test source\n",
  vaLink: [ aProof() ],
  vaGuard: [],
  vaImplements: [],
  vaCall: [{
    sKind: "test", sName: "works", nStart: 2, nEnd: 10, nLine: 0,
    nIdentityLine: 1
  }],
  vaTestIdentity: [{
    sId: "ut-def456", nLine: 1, nStart: 0, bSide: false, bWell: true,
    sKind: "unit"
  }],
  vaOwner: []
});

const fTestSourceRelations = ({
  aTestUnits, aProofGroups, aTestImplementationGroups
}) => ({
  vaTestProofRelation: [{
    aTestUnit: aTestUnits[ 0 ], aGroup: aProofGroups[ 0 ]
  }],
  vaTestImplementationRelation: aTestImplementationGroups.map(( aGroup ) => ({
    aTestUnit: aTestUnits[ 0 ], aGroup
  }))
});

/* {#it-6q1r5b} */ test( "associates overlapping proof groups with calls", () => {
  const { faTestLinked } = faCreateTestProofResolution({
    faParseTest: () => aParsedTest(), fTestSourceRelations
  });
  const aParsed = aParsedTest();
  const aLinked = faTestLinked( aParsed, aIndex(), fTestSourceRelations );

  expect( aLinked.vaLink[ 0 ]).toMatchObject({
    sReason: null, aStmt: aStatement, aStmtNamed: aStatement
  });
  expect( aLinked.vaCall[ 0 ]).toMatchObject({
    sUnitId: "ut-def456", sTestKind: "unit", sLegacyUnitId: expect.any( String ),
    vaStmt: [ aStatement ], vaStmtLinked: [ aStatement ],
    vsNameEnclosing: [ "works" ]
  });
});
