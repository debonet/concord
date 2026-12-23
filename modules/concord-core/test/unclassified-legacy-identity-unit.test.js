"use strict";

const { faAssignTestIdentity } = require(
  "../scripts/test-identity-remapping.js"
);

const faModel = (
  sReason = null, sPath = "test/legacy.test.js", sName = "legacy"
) => {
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
        sKind: "test", sName, sUnitId: null, sLegacyUnitId, nFirstLine: 1,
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
// @proves s-9aax1a
// @proves s-8yqeh5
// @proves s-w1c1et
/* {#ut-l0j5mo} */ test( "preserves unclassified legacy identities and reports the need for a human", () => {
  const vaWrite = [];
  const reader = {
    fWriteText: ( ...vaArg ) => vaWrite.push( vaArg ),
    faLanguageForPath: () => null
  };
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
  const aUnlinkedRegion = faAssignTestIdentity(
    reader, aConflict, aMinters
  );
  expect( aUnlinkedRegion.vsOutput ).toEqual([
    "test/legacy.test.js:1  ut-old001\n"
  ]);
  expect( aUnlinkedRegion.maLegacyTarget.get(
    "test/legacy.test.js#tu-legacy1"
  )).toBe( "#ut-old001" );
  expect( vaWrite ).toHaveLength( 1 );
  expect( vaWrite[ 0 ][ 1 ]).toContain( "{#ut-old001}" );
  vaWrite.length = 0;

  const aPathNamedUnit = faAssignTestIdentity(
    reader, faModel( null, "test/unit.test.js", "integration test" ),
    aMinters
  );
  const aPathNamedIntegration = faAssignTestIdentity(
    reader, faModel( null, "test/integration.test.js", "unit test" ),
    aMinters
  );
  expect( aPathNamedUnit.vsOutput[ 0 ]).toContain(
    "test/unit.test.js:1  #t-old001  requires human"
  );
  expect( aPathNamedIntegration.vsOutput[ 0 ]).toContain(
    "test/integration.test.js:1  #t-old001  requires human"
  );
  expect( aMinters.fsId ).not.toHaveBeenCalled();
});

// @proves s-1u0xd1
/* {#ut-ni2ifj} */ test( "missing inline identity insertion capability refuses before writes", () => {
  const vaWrite = [];
  const aCall = { sKind: "test", sName: "plain test", sUnitId: null,
    sLegacyUnitId: "tu-inline1", nFirstLine: 1, nLine: 1, vaIdentity: [] };
  const aModel = {
    vaTestParsed: [{ sPath: "test/plain.test.js", sText: "test( 'plain' );\n",
      bSide: false, vaCall: [ aCall ] }],
    vaCodeRef: [
      { sKind: "tested-by", sTarget: "test/plain.test.js#tu-inline1",
        sReason: null, sPathCode: "src/plain.js", nSourceStartLine: 1,
        nSourceEndLine: 2 },
      { sKind: "implements", sReason: null, sId: "s-plain01",
        sPathCode: "src/plain.js", nSourceStartLine: 1,
        nSourceEndLine: 2 }
    ]
  };
  expect(() => faAssignTestIdentity({
    fWriteText: ( ...vaArg ) => vaWrite.push( vaArg ),
    faLanguageForPath: () => null
  }, aModel, { fsId: () => "ut-plain01" })).toThrow(
    /no test identity marker insertion is defined for test\/plain\.test\.js/
  );
  expect( vaWrite ).toEqual([]);
});

// @proves s-vk5myd
/* {#ut-2cekc1} */ test( "two sidecar test identities on one line refuse before sidecar writes", () => {
  const sPath = "test/shared-line.test.js";
  const sSidecar = sPath + ".concord";
  const vaWrite = [], vaDiff = [];
  const aCall = ( sId, sName ) => ({ sKind: "test", sName, sUnitId: null,
    sLegacyUnitId: sId, nFirstLine: 1, nLine: 1, vaIdentity: [] });
  const aTest = { sPath, sPathSidecar: sSidecar,
    sText: "test('first'); test('second');\n",
    sTextTarget: "test('first'); test('second');\n", bSide: true,
    vnLineMap: [ 1 ], vaOverlayDirective: [],
    vaCall: [ aCall( "tu-first1", "first" ), aCall( "tu-second1", "second" ) ] };
  const vaCodeRef = [ "tu-first1", "tu-second1" ].map(( sId ) => ({
    sKind: "tested-by", sTarget: sPath + "#" + sId, sReason: null,
    sPathCode: "src/shared-line.js", nSourceStartLine: 1,
    nSourceEndLine: 2
  })).concat([{ sKind: "implements", sReason: null, sId: "s-shared1",
    sPathCode: "src/shared-line.js", nSourceStartLine: 1,
    nSourceEndLine: 2 }]);
  expect(() => faAssignTestIdentity({
    fWriteText: ( ...vaArg ) => vaWrite.push( vaArg ),
    faLanguageForPath: () => null,
    fsDiffForOverlay: ( ...vaArg ) => { vaDiff.push( vaArg ); return "diff"; }
  }, { vaTestParsed: [ aTest ], vaCodeRef }, {
    fsId: ( sPrefix ) => sPrefix + "-new001"
  })).toThrow( /test\/shared-line\.test\.js\.concord:1/ );
  expect( vaWrite ).toEqual([]);
  expect( vaDiff ).toEqual([]);
});

const faModelForLegacyAssignment = ({
  sTestPath, sTestName, vaRegion, bSide = false, sText, aCallExtra = {},
  sPathSidecar, sTextTarget, vnLineMap, vaOverlayDirective
}) => {
  const sLegacyUnitId = "tu-old001";
  const sMarker = "{#t-old001}";
  const aMarker = {
    sId: "t-old001", sKind: null, bLegacy: true, bSide,
    sText: sMarker, nStart: 0
  };
  const vaImplements = vaRegion.map(( aRegion ) => ({
    sKind: "implements", sReason: null, sId: aRegion.sId,
    sPath: aRegion.sPath, sPathCode: aRegion.sPath,
    nSourceStartLine: aRegion.nStart, nSourceEndLine: aRegion.nEnd
  }));
  const vaTestedBy = Array.from(new Set( vaRegion.map(( aRegion ) => (
    aRegion.sPath
  ))).values()).map(( sPathCode ) => ({
    sKind: "tested-by", sReason: null,
    sTarget: sTestPath + "#" + sLegacyUnitId,
    sPath: sPathCode, sPathCode,
    nSourceStartLine: 1, nSourceEndLine: 20
  }));
  const aTest = {
    sPath: sTestPath,
    sText: sText ?? `${sMarker} test( "${sTestName}", () => {} );\n`,
    bSide,
    vaCall: [{
      sKind: "test", sName: sTestName, sUnitId: null, sLegacyUnitId,
      nFirstLine: 1, nLine: 0, nStart: 0, nEnd: 20,
      vaIdentity: bSide ? [] : [ aMarker ],
      ...aCallExtra
    }]
  };
  if( bSide ){
    aTest.sPathSidecar = sPathSidecar;
    aTest.sTextTarget = sTextTarget;
    aTest.vnLineMap = vnLineMap;
    aTest.vaOverlayDirective = vaOverlayDirective;
  }
  const vaCode = Array.from(new Set( vaRegion.map(( aRegion ) => (
    aRegion.sPath
  ))).values()).map(( sPath ) => ({ sPath, sText: "const value = 1;\n" }));
  return {
    vaTestParsed: [ aTest ], vaCode, vaMarker: [],
    vaCodeRef: vaImplements.concat( vaTestedBy ),
    aLines: { vaImplements, vaTestedBy: [] }
  };
};

// @proves s-3s9zlj
// @proves s-8yqeh5
// @proves s-r7jx8p
/* {#ut-275j52} */ test( "assigns legacy kind from resolved region count, not test names or paths", () => {
  const vaWrite = [];
  const reader = {
    fWriteText: ( ...vaArg ) => vaWrite.push( vaArg ),
    faLanguageForPath: () => null
  };
  const aMinters = { fsId: jest.fn() };
  const aUnit = faAssignTestIdentity( reader, faModelForLegacyAssignment({
    sTestPath: "test/integration.test.js", sTestName: "integration behavior",
    vaRegion: [{ sPath: "src/one.js", sId: "s-one01", nStart: 1, nEnd: 4 }]
  }), aMinters );
  const aIntegration = faAssignTestIdentity( reader, faModelForLegacyAssignment({
    sTestPath: "test/unit.test.js", sTestName: "unit behavior",
    vaRegion: [
      { sPath: "src/one.js", sId: "s-one01", nStart: 1, nEnd: 4 },
      { sPath: "src/one.js", sId: "s-two02", nStart: 6, nEnd: 8 }
    ]
  }), aMinters );

  expect( vaWrite ).toEqual([
    [ "test/integration.test.js",
      "{#ut-old001} test( \"integration behavior\", () => {} );\n" ],
    [ "test/unit.test.js",
      "{#it-old001} test( \"unit behavior\", () => {} );\n" ]
  ]);
  expect( aUnit.maLegacyTarget.get( "#t-old001" )).toBe( "#ut-old001" );
  expect( aIntegration.maLegacyTarget.get( "#t-old001" )).toBe( "#it-old001" );
  expect( aUnit.vsOutput ).toEqual([ "test/integration.test.js:1  ut-old001\n" ]);
  expect( aIntegration.vsOutput ).toEqual([ "test/unit.test.js:1  it-old001\n" ]);
  expect( aMinters.fsId ).not.toHaveBeenCalled();
});

// @proves s-04499s
// @proves s-k3y8d5
/* {#ut-8w83x5} */ test( "writes inline insertions and sidecar diffs through reader capabilities", () => {
  const vaWrite = [];
  const vaDiff = [];
  const reader = {
    fWriteText: ( ...vaArg ) => vaWrite.push( vaArg ),
    faLanguageForPath: () => ({
      fInsertTestIdentity: ( sText, aCall, sId ) => (
        `/* {#${sId}} */ ` + sText
      )
    }),
    fsDiffForOverlay: ( ...vaArg ) => {
      vaDiff.push( vaArg );
      return "sidecar diff";
    }
  };
  const aInline = faAssignTestIdentity( reader, faModelForLegacyAssignment({
    sTestPath: "test/inline.test.js", sTestName: "inline behavior",
    sText: "test( \"inline behavior\", () => {} );\n",
    vaRegion: [{ sPath: "src/inline.js", sId: "s-inline", nStart: 1, nEnd: 3 }],
    aCallExtra: { vaIdentity: [] }
  }), { fsId: () => "ut-inline1" } );
  const aSidecar = faAssignTestIdentity( reader, faModelForLegacyAssignment({
    sTestPath: "test/sidecar.test.js", sTestName: "sidecar behavior",
    sText: "test( \"sidecar behavior\", () => {} );\n",
    vaRegion: [{ sPath: "src/sidecar.js", sId: "s-sidecar", nStart: 1, nEnd: 3 }],
    bSide: true,
    sPathSidecar: "test/sidecar.test.js.concord",
    sTextTarget: "test( \"sidecar behavior\", () => {} );\n",
    vnLineMap: [ 1, 2 ], vaOverlayDirective: []
  }), { fsId: () => "ut-sidecar1" } );

  expect( vaWrite ).toEqual([
    [ "test/inline.test.js",
      "/* {#ut-inline1} */ test( \"inline behavior\", () => {} );\n" ],
    [ "test/sidecar.test.js.concord", "sidecar diff" ]
  ]);
  expect( vaDiff ).toEqual([[
    "test( \"sidecar behavior\", () => {} );\n",
    "test/sidecar.test.js",
    "{#ut-sidecar1}\ntest( \"sidecar behavior\", () => {} );\n",
    [ null, 1, 2 ]
  ]]);
  expect( aInline.maLegacyTarget.get( "test/inline.test.js#tu-old001" ))
    .toBe( "#ut-inline1" );
  expect( aSidecar.maLegacyTarget.get( "test/sidecar.test.js#tu-old001" ))
    .toBe( "#ut-sidecar1" );
});

// @proves s-taoc14
// @proves s-m6o3w8
// @proves s-96pfa4
// @proves s-noboua
// @proves s-9cq3pa
// @proves s-04499s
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
  const aSidecarMarker = {
    sId: "t-old003", sKind: "unit", bLegacy: true, bSide: true,
    sText: "{#t-old003 kind=unit}", nLine: 1
  };
  const aSidecarTest = {
    sPath: "test/sidecar.test.js",
    sPathSidecar: "test/sidecar.test.js.concord",
    sText: "{#t-old003 kind=unit}\ntest( \"sidecar legacy\", () => {} );\n",
    sTextTarget: "test( \"sidecar legacy\", () => {} );\n",
    bSide: true, vnLineMap: [ null, 1, 2 ],
    vaOverlayDirective: [{ nVirtualLine: 1 }],
    vaTestIdentity: [ aSidecarMarker ],
    vaCall: [{
      sKind: "test", sName: "sidecar legacy", sUnitId: "t-old003",
      sLegacyUnitId: "tu-hash03", nFirstLine: 2, nLine: 1,
      vaIdentity: [ aSidecarMarker ]
    }]
  };
  const vaWrite = [];
  const vaSidecarDiff = [];
  const aResult = faAssignTestIdentity(
    { fWriteText: ( ...vaArg ) => vaWrite.push( vaArg ),
      faLanguageForPath: () => null,
      fsDiffForOverlay: ( ...vaArg ) => {
        vaSidecarDiff.push( vaArg );
        return "sidecar migration diff";
      } },
    { vaTestParsed: [ aTest, aIntegrationTest, aSidecarTest ], vaCodeRef: [] },
    { fsId: jest.fn() }
  );

  expect( vaWrite ).toEqual([[
    "test/legacy.test.js",
    "{#ut-old001} test( \"old unit\", () => {} );\n"
  ], [
    "test/integration.test.js",
    "{#it-old002} test( \"old integration\", () => {} );\n"
  ], [
    "test/sidecar.test.js.concord", "sidecar migration diff"
  ]]);
  expect( aResult.maLegacyTarget ).toEqual(new Map([
    [ "test/legacy.test.js#tu-hash01", "#ut-old001" ],
    [ "#t-old001", "#ut-old001" ],
    [ "test/integration.test.js#tu-hash02", "#it-old002" ],
    [ "#t-old002", "#it-old002" ],
    [ "test/sidecar.test.js#tu-hash03", "#ut-old003" ],
    [ "#t-old003", "#ut-old003" ]
  ]));
  expect( aResult.vsOutput ).toEqual([
    "test/legacy.test.js:1  ut-old001\n",
    "test/integration.test.js:1  it-old002\n",
    "test/sidecar.test.js:2  ut-old003\n"
  ]);
  expect( vaSidecarDiff ).toEqual([[
    aSidecarTest.sTextTarget,
    aSidecarTest.sPath,
    "{#ut-old003}\ntest( \"sidecar legacy\", () => {} );\n",
    aSidecarTest.vnLineMap
  ]]);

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
    { fWriteText: ( ...vaArg ) => vaCurrentWrite.push( vaArg ),
      faLanguageForPath: () => null },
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
