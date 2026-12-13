"use strict";

const { faAssignTestIdentity } = require( "../scripts/spec-map-index.js" );

const faModel = ( sReason = null ) => {
  const sPath = "test/legacy.test.js";
  const sLegacyUnitId = "tu-legacy1";
  const sMarker = "{#t-old001}";
  const aIdentity = {
    sId: "t-old001", sKind: null, bLegacy: true, bSide: false,
    sText: sMarker, nStart: 0
  };
  return {
    vaTestParsed: [{
      sPath,
      sText: sMarker + " test( \"legacy\", () => {} );\n",
      bSide: false,
      vaCall: [{
        sKind: "test", sUnitId: null, sLegacyUnitId, nFirstLine: 1,
        vaIdentity: [ aIdentity ]
      }]
    }],
    vaCodeRef: sReason === null ? [] : [{
      sKind: "tested-by",
      sTarget: sPath + "#" + sLegacyUnitId,
      sReason,
      sPathCode: "src/implementation.js",
      nSourceStartLine: 1,
      nSourceEndLine: 2
    }]
  };
};

// @proves s-ph4exx
// @proves s-5nuz89
// @proves s-v7zzs5
// @proves s-w1c1et
/* {#ut-l0j5mo} */ test( "preserves unclassified legacy identities and reports the need for a human", () => {
  const vaWrite = [];
  const reader = { fWriteText: ( ...vaArg ) => vaWrite.push( vaArg ) };
  const aMinters = { fsId: jest.fn() };
  const aNoEvidence = faAssignTestIdentity( reader, faModel(), aMinters );

  expect( aNoEvidence.vsOutput ).toEqual([
    "test/legacy.test.js:1  #t-old001  requires human kind classification\n"
  ]);
  expect( aNoEvidence.maLegacyTarget.size ).toBe( 0 );
  expect( aMinters.fsId ).not.toHaveBeenCalled();
  expect( vaWrite ).toEqual([]);

  const aUnresolved = faAssignTestIdentity(
    reader, faModel( "stale hash" ), aMinters
  );
  expect( aUnresolved.vsOutput ).toEqual(aNoEvidence.vsOutput);
  expect( aUnresolved.maLegacyTarget.size ).toBe( 0 );
  expect( vaWrite ).toEqual([]);

  const aConflict = faModel();
  const aLink = {
    sKind: "tested-by",
    sTarget: "test/legacy.test.js#tu-legacy1",
    sReason: null,
    sPathCode: "src/implementation.js",
    nSourceStartLine: 1,
    nSourceEndLine: 2
  };
  const aImplementation = {
    sKind: "implements", sReason: null, sId: "s-spec01",
    sPathCode: "src/implementation.js",
    nSourceStartLine: 1,
    nSourceEndLine: 2
  };
  aConflict.vaCodeRef = [ aLink, aImplementation ];
  aConflict.aLines = {
    vaImplements: [{
      ...aImplementation, nSourceStartLine: 2, nSourceEndLine: 3
    }],
    vaTestedBy: []
  };
  aConflict.vaCode = [{
    sPath: "src/implementation.js", sText: "const value = true;\n"
  }];
  const aAmbiguousModules = faAssignTestIdentity(
    reader, aConflict, aMinters
  );
  expect( aAmbiguousModules.vsOutput ).toEqual(aNoEvidence.vsOutput);
  expect( aAmbiguousModules.maLegacyTarget.size ).toBe( 0 );
  expect( vaWrite ).toEqual([]);
});

// @proves s-taoc14
// @proves s-m6o3w8
// @proves s-96pfa4
// @proves s-noboua
// @proves s-9cq3pa
/* {#ut-245753} */ test( "maps both explicit legacy kinds and preserves current identities", () => {
  const sText = "{#t-old001 kind=unit} test( \"old unit\", () => {} );\n";
  const aMarker = {
    sId: "t-old001", sKind: "unit", bLegacy: true, bSide: false,
    sText: "{#t-old001 kind=unit}", nStart: 0
  };
  const aCall = {
    sKind: "test", sUnitId: "t-old001", sLegacyUnitId: "tu-hash01",
    nFirstLine: 1, vaIdentity: [ aMarker ]
  };
  const aTest = {
    sPath: "test/legacy.test.js", sText, bSide: false, vaCall: [ aCall ]
  };
  const sIntegrationText =
    "{#t-old002 kind=integration} test( \"old integration\", () => {} );\n";
  const aIntegrationMarker = {
    sId: "t-old002", sKind: "integration", bLegacy: true, bSide: false,
    sText: "{#t-old002 kind=integration}", nStart: 0
  };
  const aIntegrationTest = {
    sPath: "test/integration.test.js", sText: sIntegrationText, bSide: false,
    vaCall: [{
      sKind: "test", sUnitId: "t-old002", sLegacyUnitId: "tu-hash02",
      nFirstLine: 1, vaIdentity: [ aIntegrationMarker ]
    }]
  };
  const vaWrite = [];
  const aResult = faAssignTestIdentity(
    { fWriteText: ( ...vaArg ) => vaWrite.push( vaArg ) },
    { vaTestParsed: [ aTest, aIntegrationTest ], vaCodeRef: [] },
    { fsId: jest.fn() }
  );

  expect( vaWrite ).toEqual([[
    "test/legacy.test.js",
    "{#ut-old001} test( \"old unit\", () => {} );\n"
  ], [
    "test/integration.test.js",
    "{#it-old002} test( \"old integration\", () => {} );\n"
  ]]);
  expect( aResult.maLegacyTarget ).toEqual(new Map([
    [ "test/legacy.test.js#tu-hash01", "#ut-old001" ],
    [ "#t-old001", "#ut-old001" ],
    [ "test/integration.test.js#tu-hash02", "#it-old002" ],
    [ "#t-old002", "#it-old002" ]
  ]));
  expect( aResult.vsOutput ).toEqual([
    "test/legacy.test.js:1  ut-old001\n",
    "test/integration.test.js:1  it-old002\n"
  ]);

  const faCurrentTest = ( sId, sKind ) => {
    const sMarker = "{#" + sId + "}";
    const aMarkerCurrent = {
      sId, sKind, bLegacy: false, bSide: false, bWell: true,
      sText: sMarker, nStart: 0
    };
    return {
      sPath: "test/current.test.js",
      sText: sMarker + " test( \"current\", () => {} );\n",
      bSide: false,
      vaCall: [{
        sKind: "test", sUnitId: sId, sLegacyUnitId: null,
        nFirstLine: 1, vaIdentity: [ aMarkerCurrent ]
      }]
    };
  };
  const vaCurrentTest = [
    faCurrentTest( "ut-aa1111", "unit" ),
    faCurrentTest( "it-bb2222", "integration" )
  ];
  const vaCurrentWrite = [];
  const aCurrentMinter = { fsId: jest.fn() };
  const aCurrent = faAssignTestIdentity(
    { fWriteText: ( ...vaArg ) => vaCurrentWrite.push( vaArg ) },
    { vaTestParsed: vaCurrentTest, vaCodeRef: [] },
    aCurrentMinter
  );

  expect( vaCurrentWrite ).toEqual([]);
  expect( aCurrent.vsOutput ).toEqual([]);
  expect( aCurrentMinter.fsId ).not.toHaveBeenCalled();
  expect( vaCurrentTest.map(( aTest ) => aTest.sText )).toEqual([
    "{#ut-aa1111} test( \"current\", () => {} );\n",
    "{#it-bb2222} test( \"current\", () => {} );\n"
  ]);
});
