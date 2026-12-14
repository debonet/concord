"use strict";

// @proves s-9up8ca
// @proves s-v0q6n1
// @proves s-k8t2pc
// @proves s-g2t7n4
// @proves s-r6j3cp
const {
  faCreateTestProofResolution
} = require( "../scripts/test-proof-resolution.js" );

const aStatement = {
  sId: "s-abc123", sType: "s", sHash: "current", sPath: "specs/a.md"
};
const aOtherStatement = {
  sId: "s-def456", sType: "s", sHash: "current", sPath: "specs/a.md"
};

const aIndex = ( vaStatement = [ aStatement ] ) => ({
  avaMarkerForId: new Map(vaStatement.map(( aStmt ) => [ aStmt.sId, [ aStmt ] ])),
  avaMarkerForBody: new Map()
});

const aProof = ( sId = aStatement.sId ) => ({
  bWell: true, sId, sHash: "", sPart: null, bGuard: false,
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

// @proves s-w6n3k9
/* {#ut-atrspc} */ test( "proof resolution factory returns its three public methods", () => {
  const faParseTest = jest.fn(() => aParsedTest());
  const fRelations = jest.fn(fTestSourceRelations);
  const aResolution = faCreateTestProofResolution({ faParseTest,
    fTestSourceRelations: fRelations });

  expect( Object.keys( aResolution ).sort() ).toEqual([
    "faLinkResolved", "faTestLinked", "fvaTestResolved"
  ]);
  expect( Object.values( aResolution ).every(( fMethod ) => (
    typeof fMethod === "function"
  ))).toBe( true );
  const aLinked = aResolution.faTestLinked( aParsedTest(), aIndex());
  expect( fRelations ).toHaveBeenCalledWith({
    aTestUnits: [ expect.objectContaining({ sName: "works" }) ],
    aProofGroups: aLinked.vaLink,
    aTestImplementationGroups: []
  });
});

// @proves s-9up8ca
/* {#ut-5p4n8r} */ test( "resolves proof links and identifies missing targets", () => {
  const { faLinkResolved } = faCreateTestProofResolution({
    faParseTest: () => aParsedTest(), fTestSourceRelations
  });
  const aResolved = faLinkResolved( aProof(), "test/example.test.js", aIndex());

  expect( aResolved ).toMatchObject({
    sPath: "test/example.test.js", sReason: null, bStale: false,
    bIdAbsent: false, aStmtNamed: aStatement, aStmt: aStatement
  });
  expect( faLinkResolved({
    ...aProof(), sId: "s-missing", bWell: true
  }, "test/example.test.js", aIndex())).toMatchObject({
    sReason: "no such statement", bIdAbsent: true,
    aStmtNamed: null, aStmt: null
  });
  expect( faLinkResolved({
    ...aProof(), bWell: false
  }, "test/example.test.js", aIndex())).toMatchObject({
    sReason: "malformed", bIdAbsent: false,
    aStmtNamed: null, aStmt: null
  });
});

// @proves s-v0q6n1
// @proves s-k8t2pc
// @proves s-g2t7n4
/* {#ut-sj09lq} */ test( "returns resolved calls and groups from the configured overlap relations", () => {
  const aTest = aParsedTest();
  const aGuard = { ...aProof(), bGuard: true };
  aTest.vaGuard = [ aGuard ];
  const aImplementation = {
    bWell: true, sId: aStatement.sId, sHash: "", sText: "implementation",
    nLine: 2, nRegionStart: 0, nRegionEnd: 20,
    nSourceStartLine: 2, nSourceEndLine: 4
  };
  aTest.vaImplements = [ aImplementation ];
  const fRelations = jest.fn(({
    aTestUnits, aProofGroups, aTestImplementationGroups
  }) => ({
    vaTestProofRelation: [{
      aTestUnit: aTestUnits[ 0 ], aGroup: aProofGroups[ 0 ]
    }],
    vaTestImplementationRelation: [{
      aTestUnit: aTestUnits[ 0 ], aGroup: aTestImplementationGroups[ 0 ]
    }]
  }));
  const { faTestLinked } = faCreateTestProofResolution({
    faParseTest: () => aTest, fTestSourceRelations
  });

  const aLinked = faTestLinked( aTest, aIndex(), fRelations );

  expect( fRelations ).toHaveBeenCalledWith({
    aTestUnits: [ aTest.vaCall[ 0 ] ],
    aProofGroups: aLinked.vaLink,
    aTestImplementationGroups: [ aImplementation ]
  });
  expect( aLinked.vaLink[ 0 ]).toMatchObject({
    sReason: null, aStmt: aStatement, aStmtNamed: aStatement
  });
  expect( aLinked.vaGuard[ 0 ]).toMatchObject({
    sReason: null, bGuard: true, aStmt: aStatement
  });
  expect( aLinked.vaCall[ 0 ]).toMatchObject({
    sUnitId: "ut-def456", sTestKind: "unit",
    vaIdentity: [{
      sId: "ut-def456", nLine: 1, nStart: 0, bSide: false, bWell: true,
      sKind: "unit"
    }],
    sLegacyUnitId: expect.any( String ),
    nFirstLine: 1, nLastLine: 1,
    vaStmt: [ aStatement ], vaStmtLinked: [ aStatement ],
    vsNameEnclosing: [ "works" ]
  });
  expect( aLinked.vaImplements[ 0 ]).toMatchObject({
    sReason: null, sId: aStatement.sId, sPath: aTest.sPath
  });
});

// @proves s-v7r4p2
// @proves s-j5c9x3
/* {#ut-6xp7q0} */ test( "maps each overlapping proof region and preserves repeated statement links", () => {
  const aTest = aParsedTest();
  aTest.vaLink = [ aProof(), aProof( aOtherStatement.sId ), aProof() ];
  const fRelations = ({ aTestUnits, aProofGroups }) => ({
    vaTestProofRelation: aProofGroups.map(( aGroup ) => ({
      aTestUnit: aTestUnits[ 0 ], aGroup
    })),
    vaTestImplementationRelation: []
  });
  const { faTestLinked } = faCreateTestProofResolution({
    faParseTest: () => aTest, fTestSourceRelations: fRelations
  });

  const aLinked = faTestLinked( aTest, aIndex([ aStatement, aOtherStatement ]));

  expect( aLinked.vaLink.map(( aLink ) => aLink.sId )).toEqual([
    aStatement.sId, aOtherStatement.sId, aStatement.sId
  ]);
  expect( aLinked.vaCall[ 0 ].vaStmt ).toEqual([
    aStatement, aOtherStatement
  ]);
  expect( aLinked.vaCall[ 0 ].vaStmtLinked ).toEqual([
    aStatement, aOtherStatement
  ]);
});

// @proves s-r6j3cp
/* {#ut-7w2m9k} */ test( "uses the configured parser and cache for test files", () => {
  const faParseTest = jest.fn(() => aParsedTest());
  const fxParse = jest.fn(( _sKind, aFile, fParse ) => fParse( aFile ));
  const { fvaTestResolved } = faCreateTestProofResolution({
    faParseTest, fTestSourceRelations
  });
  const [ aResolved ] = fvaTestResolved(
    [{ sPath: "test/example.test.js", sText: "test source\n" }],
    aIndex(), { fxParse }
  );

  expect( fxParse ).toHaveBeenCalledWith(
    "test", expect.objectContaining({ sPath: "test/example.test.js" }),
    faParseTest
  );
  expect( faParseTest ).toHaveBeenCalledTimes( 1 );
  expect( aResolved.bFull ).toBe( true );
  expect( aResolved.vaCall[ 0 ].asOwner ).toEqual(
    new Set([ "specs/a.md" ])
  );
});
