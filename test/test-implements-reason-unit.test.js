"use strict";

const { faCreateTestProofResolution } = require(
  "../scripts/test-proof-resolution.js"
);

const { faTestLinked } = faCreateTestProofResolution({
  faParseTest: ( aTest ) => aTest
});

const aStatement = { sId: "s-abc123", sType: "s", sHash: "1234567" };
const aImplementation = {
  bWell: true,
  sId: "s-abc123",
  sHash: "1234567",
  nLine: 2,
  nRegionStart: 10,
  nRegionEnd: 30,
  nSourceStartLine: 2,
  nSourceEndLine: 3,
  sText: "// @implements s-abc123"
};
const aFound = ( aLine = aStatement, cPlace = 1 ) => (
  Array.from({ length: cPlace }, () => aLine)
);
const aTestCall = ( aLine = aStatement, aMore = {} ) => ({
  sKind: "test",
  nLine: 14,
  nStart: 15,
  nEnd: 25,
  ...aMore
});
const faImplementationFor = (
  aImpl, aLine = aStatement, cPlace = 1, vaCall = [], bProof = true
) => {
  const aTest = {
    sPath: "test/example.test.js",
    sText: "x".repeat( 40 ),
    vaLink: bProof
      ? [{
        bWell: true, bGuard: false, sPart: null, sId: "s-abc123",
        nRegionStart: 10, nRegionEnd: 30
      }]
      : [],
    vaGuard: [],
    vaTestIdentity: [],
    vaCall,
    vaImplements: [ aImpl ]
  };
  const aIndex = {
    avaMarkerForId: new Map([[ "s-abc123", aFound( aLine, cPlace )]]),
    avaMarkerForBody: new Map()
  };
  return faTestLinked( aTest, aIndex ).vaImplements[ 0 ];
};
const fReasonFor = ( ...aArgs ) => faImplementationFor( ...aArgs ).sReason;

// @proves s-nlzsly
// @proves s-w4wun2
// @proves s-ljxzt6
// @proves s-dssqhc
// @proves s-fiabr2
/* {#ut-yk1uqv} */ test( "test implementation links require a valid, proving test in scope", () => {
  expect( fReasonFor({ ...aImplementation, bWell: false })).toBe( "malformed" );
  expect( fReasonFor( aImplementation, null, 0 )).toBe( "no such statement" );
  expect( fReasonFor( aImplementation, null, 2 )).toBe( "duplicate id" );
  expect( fReasonFor( aImplementation, { sType: "p", sHash: "1234567" })
    ).toBe( "names a line of type pointer (p)" );
  expect( fReasonFor( aImplementation, { sType: "s", sHash: "7654321" })
    ).toBe( "stale hash" );

  expect( fReasonFor( aImplementation, aStatement, 1, [ aTestCall() ])
    ).toBeNull();
  expect( fReasonFor(
    aImplementation,
    aStatement,
    1,
    [ aTestCall( aStatement, { nEnd: 10 }) ],
    false
  )).toBe( "no test it covers proves the statement" );
  expect( fReasonFor(
    aImplementation,
    aStatement,
    1,
    [ aTestCall( aStatement, { sKind: "describe" }) ]
  )).toBe( "no test it covers proves the statement" );
});

// @proves s-dssqhc
/* {#ut-9m7vzk} */ test( "maps a test implementation group to its source record", () => {
  const aImpl = faImplementationFor(
    aImplementation, aStatement, 1, [ aTestCall() ], false
  );

  expect( aImpl ).toMatchObject({
    sPath: "test/example.test.js",
    nLine: 2,
    nRegionStart: 10,
    nRegionEnd: 30,
    nSourceStartLine: 2,
    nSourceEndLine: 3,
    sKind: "implements",
    sTarget: "s-abc123",
    sStamp: "1234567",
    bWell: true,
    sText: "// @implements s-abc123",
    sReason: "no test it covers proves the statement",
    sId: "s-abc123",
    bTest: true,
    sNameCall: null
  });
});
