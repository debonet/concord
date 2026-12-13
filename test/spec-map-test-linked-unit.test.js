"use strict";

const { faIndexForMarkers, faTestLinked } = require( "../scripts/spec-map-index.js" );

const sId = "s-example";
const sHash = "1234567";
const aStatement = {
  sId,
  sHash,
  sType: "s",
  sPath: "specs/example.md",
  nLine: 1,
  sBody: "example",
  sText: "Example statement.",
  bMalformed: false
};

const fLink = ( bGuard, sTarget = sId, sStamp = sHash, nStart = 0, nEnd = 30 ) => ({
  bWell: true,
  bGuard,
  sPart: null,
  sId: sTarget,
  sHash: sStamp,
  nLine: 1,
  sText: "reference",
  nRegionStart: nStart,
  nRegionEnd: nEnd
});

const fCall = ( nLine, nStart, nEnd, sName ) => ({
  sKind: "test",
  sName,
  nLine,
  nIdentityLine: nLine + 1,
  nStart,
  nEnd
});

// @proves s-8zibli
// @proves s-9wbr29
// @proves s-ctbylk
// @proves s-fiabr2
// @proves s-i6cch2
// @proves s-jcgn2k
// @proves s-nlzsly
/* {#ut-qgat03} */ test( "test linking keeps identities, proofs, guards and test implementations separate", () => {
  const aIndex = faIndexForMarkers([ aStatement ]);
  const aTest = {
    sPath: "test/example.test.js",
    sText: "x".repeat( 80 ),
    vaLink: [ fLink( false ), fLink( false ) ],
    vaGuard: [
      fLink( true, sId, sHash, 0, 30 ),
      fLink( true, sId, "7654321", 30, 60 ),
      fLink( true, "s-missing", "7654321", 30, 60 )
    ],
    vaCall: [ fCall( 2, 10, 30, "first" ), fCall( 3, 40, 60, "second" ) ],
    vaTestIdentity: [
      { sId: "ut-abc123", sKind: "unit", bWell: true, nLine: 3, nStart: 0 },
      { sId: "ut-def456", sKind: "unit", bWell: true, nLine: 4, nStart: 0 }
    ],
    vaOwner: [],
    vaImplements: [ fLink( false, sId, sHash, 0, 30 ), fLink( false, sId, sHash, 30, 60 ) ]
  };

  const aLinked = faTestLinked( aTest, aIndex );
  expect( aLinked.vaLink[ 0 ]).toMatchObject({ sReason: null, bStale: false });
  expect( aLinked.vaLink[ 1 ]).toMatchObject({ sReason: null, bStale: false });
  expect( aLinked.vaCall[ 0 ]).toMatchObject({
    sUnitId: "ut-abc123",
    sTestKind: "unit",
    vaStmt: [ aStatement ],
    vaStmtLinked: [ aStatement ]
  });
  expect( aLinked.vaCall[ 1 ]).toMatchObject({
    sUnitId: "ut-def456",
    sTestKind: "unit",
    vaStmt: [],
    vaStmtLinked: []
  });
  expect( aLinked.vaGuard.map(( aGuard ) => [ aGuard.sReason, aGuard.bStale, aGuard.bIdAbsent ]))
    .toEqual([
      [ null, false, false ],
      [ null, true, false ],
      [ "no such statement", false, true ]
    ]);
  expect( aLinked.vaImplements.map(( aImpl ) => [ aImpl.sReason, aImpl.sId ]))
    .toEqual([
      [ null, sId ],
      [ "no test it covers proves the statement", sId ]
    ]);

  const aMoved = faTestLinked({
    ...aTest,
    vaCall: [ fCall( 8, 10, 30, "first" ) ],
    vaTestIdentity: [{
      sId: "ut-abc123", sKind: "unit", bWell: true, nLine: 9, nStart: 0
    }]
  }, aIndex );
  expect( aMoved.vaCall[ 0 ].sUnitId ).toBe( aLinked.vaCall[ 0 ].sUnitId );
});
