"use strict";

const { faResolvedForTestedByRef } = require(
  "../scripts/implementation-reference-resolution.js"
);

const fTest = ( sPath, sId, sKind, asProof ) => ({
  sPath,
  vaCall: [{
    sKind: "test", sUnitId: sId, sTestKind: sKind,
    sLegacyUnitId: sId.startsWith( "t-" ) ? "tu-12345678" : null,
    nStart: 10, nEnd: 80
  }],
  vaLink: asProof.map(( sProof ) => ({
    sReason: null, nRegionStart: 10, nRegionEnd: 80,
    sId: sProof, aStmt: { sId: sProof }
  }))
});

const fRef = ( sTarget, aOver = {} ) => ({
  sTarget, sPath: "src/example.js", sPathCode: "src/example.js",
  nSourceStartLine: 15, nSourceEndLine: 25, bFileWide: false,
  bMisplaced: false, bWell: true,
  ...aOver
});

const fModel = ( vaTestParsed, asImpl = [ "s-example" ] ) => ({
  vaTestParsed,
  vaCodeRef: asImpl.map(( sId ) => ({
    sReason: null, sPathCode: "src/example.js", sId,
    nSourceStartLine: 1, nSourceEndLine: 40
  }))
});

// @spec modules/module-df1928771e9f36ba/specs/implementation-reference-resolution.md
// @proves s-23wmhe
// @proves s-50dzy6
// @proves s-5pn25t
// @proves s-3uwmnn
// @proves s-d4b5k9
// @proves s-dugs24
// @proves s-gkhfa4
// @proves s-jn9ps5
// @proves s-se9cfh
// @proves s-uc5ici
// @proves s-xnjvmq
// @proves s-yyl1i0
// @proves s-lnueks
// @proves s-kdmfml
// @proves s-0lutrv
/* {#ut-5sau87} */ test( "resolves tested-by targets only when their test proves this region", () => {
  const aUnit = fTest( "test/unit.test.js", "ut-aaaaaa", "unit", [ "s-example" ]);
  const aIntegration = fTest(
    "test/integration.test.js", "it-bbbbbb", "integration", [ "s-example" ]
  );
  const aLegacy = fTest(
    "test/legacy.test.js", "t-cccccc", "unclassified", [ "s-example" ]
  );

  const aUnitResolved = faResolvedForTestedByRef(
    fModel([ aUnit ]), fRef( "#ut-aaaaaa" ), new Set()
  );
  expect( aUnitResolved ).toMatchObject({
    sReason: null, sTestPath: "test/unit.test.js", sTestUnitId: "ut-aaaaaa",
    sTestKind: "unit"
  });

  expect( faResolvedForTestedByRef(
    fModel([ aIntegration ]), fRef( "#it-bbbbbb" ), new Set()
  )).toMatchObject({ sReason: null, sTestKind: "integration" });

  expect( faResolvedForTestedByRef(
    fModel([ aLegacy ]), fRef( "#t-cccccc" ), new Set()
  )).toMatchObject({ sReason: null, sTestKind: "unclassified", bLegacyTestUnit: true });

  const aLegacyPathUnit = fTest(
    "test/legacy.test.js", "ut-dddddd", "unit", [ "s-example" ]
  );
  aLegacyPathUnit.vaCall[ 0 ].sLegacyUnitId = "tu-12345678";
  expect( faResolvedForTestedByRef(
    fModel([ aLegacyPathUnit ]),
    fRef( "test/legacy.test.js#tu-12345678" ), new Set()
  )).toMatchObject({ sReason: null, sTestPath: "test/legacy.test.js" });

  const aPathOnly = faResolvedForTestedByRef(
    fModel([ aUnit ]), fRef( "test/unit.test.js" ),
    new Set([ "test/unit.test.js" ])
  );
  expect( aPathOnly ).toMatchObject({ sReason: null, bLegacyTestFile: true });

  expect( faResolvedForTestedByRef(
    fModel([]), fRef( "#ut-missng" ), new Set()
  ).sReason ).toBe( "no test unit has that id" );
  expect( faResolvedForTestedByRef(
    fModel([ aUnit, aUnit ]), fRef( "#ut-aaaaaa" ), new Set()
  ).sReason ).toBe( "test unit id is ambiguous" );

  const aWrongKind = fTest( "test/wrong-kind.test.js", "ut-eeeeee", "integration", [ "s-example" ]);
  expect( faResolvedForTestedByRef(
    fModel([ aWrongKind ]), fRef( "#ut-eeeeee" ), new Set()
  ).sReason ).toBe( "test-unit identity kind does not match its marker" );

  const aNoProof = fTest( "test/no-proof.test.js", "ut-ffffff", "unit", []);
  expect( faResolvedForTestedByRef(
    fModel([ aNoProof ]), fRef( "#ut-ffffff" ), new Set()
  ).sReason ).toBe( "named test unit proves no statement implemented in this region" );

  expect( faResolvedForTestedByRef(
    fModel([ aUnit ]), fRef( "test/missing.test.js" ), new Set()
  ).sReason ).toBe( "no such declared test file" );
  expect( faResolvedForTestedByRef(
    fModel([ aUnit ]), fRef( "test/unit.test.js#not-a-unit" ), new Set()
  ).sReason ).toBe( "malformed test-unit target" );
  expect( faResolvedForTestedByRef(
    fModel([ aUnit ]), fRef( "#ut-aaaaaa", { bMisplaced: true } ), new Set()
  ).sReason ).toBe( "misplaced" );
  expect( faResolvedForTestedByRef(
    fModel([ aUnit ]), fRef( "#ut-aaaaaa", { bWell: false } ), new Set()
  ).sReason ).toBe( "malformed" );

  expect( faResolvedForTestedByRef(
    fModel([ aUnit ], [ "s-example", "s-another" ]),
    fRef( "#ut-aaaaaa", { bFileWide: true } ), new Set()
  ).sReason ).toBe( "named test unit does not prove every statement implemented by this file" );
});
