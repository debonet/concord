"use strict";

const { fsInferredLegacyTestKind } = require(
  "../scripts/legacy-test-kind-classification.js"
);

// @proves s-gq57is
// @proves s-xoicck
/* {#ut-5o77ty} */ test( "one resolving tested-by link to one implementation region in one module infers unit", () => {
  const aModel = faModelFor([
    { sPath: "src/a.js", sId: "s-a", nStart: 1, nEnd: 4 }
  ], [ "src/a.js" ]);

  expect( fsInferredLegacyTestKind( aModel, { sUnitId: "t-old001" },
    "test/named-integration.test.js" )).toBe( "unit" );
});

// @proves s-gq57is
// @proves s-xoicck
/* {#ut-y7kcey} */ test( "multiple linked regions or modules infer integration", () => {
  const aSameModule = faModelFor([
    { sPath: "src/a.js", sId: "s-a", nStart: 1, nEnd: 3 },
    { sPath: "src/a.js", sId: "s-a", nStart: 5, nEnd: 7 }
  ], [ "src/a.js" ]);
  const aDifferentModules = faModelFor([
    { sPath: "src/a.js", sId: "s-a", nStart: 1, nEnd: 4 },
    { sPath: "src/b.js", sId: "s-b", nStart: 1, nEnd: 4 }
  ], [ "src/a.js", "src/b.js" ]);

  expect( fsInferredLegacyTestKind( aSameModule,
    { sUnitId: "t-old001" }, "test/unit.test.js" )).toBe( "integration" );
  expect( fsInferredLegacyTestKind( aDifferentModules,
    { sUnitId: "t-old001" }, "test/unit.test.js" )).toBe( "integration" );
});

// @proves s-gq57is
// @proves s-xoicck
/* {#ut-jualjm} */ test( "does not infer a kind from names, paths, or unresolved tested-by links", () => {
  const aNoLinks = faModelFor([
    { sPath: "src/a.js", sId: "s-a", nStart: 1, nEnd: 4 }
  ], []);
  const aUnresolved = faModelFor([
    { sPath: "src/a.js", sId: "s-a", nStart: 1, nEnd: 4 }
  ], [ "src/a.js" ], "missing target");

  expect( fsInferredLegacyTestKind( aNoLinks,
    { sUnitId: "t-old001", sName: "unit test" },
    "test/unit.test.js" )).toBeNull();
  expect( fsInferredLegacyTestKind( aUnresolved,
    { sUnitId: "t-old001", sName: "integration test" },
    "test/integration.test.js" )).toBeNull();
});

// @proves s-gq57is
// @proves s-xoicck
/* {#ut-l6j3wn} */ test(
  "infers legacy kind only from resolving tested-by implementation evidence",
  () => {
    const aOneRegion = faModelFor([
      { sPath: "src/a.js", sId: "s-a", nStart: 1, nEnd: 4 }
    ], [ "src/a.js" ]);
    const aSameModuleManyRegions = faModelFor([
      { sPath: "src/a.js", sId: "s-a", nStart: 1, nEnd: 3 },
      { sPath: "src/a.js", sId: "s-a", nStart: 5, nEnd: 7 }
    ], [ "src/a.js" ]);
    const aNoLinks = faModelFor([
      { sPath: "src/a.js", sId: "s-a", nStart: 1, nEnd: 4 }
    ], []);
    const aUnresolved = faModelFor([
      { sPath: "src/a.js", sId: "s-a", nStart: 1, nEnd: 4 }
    ], [ "src/a.js" ], "missing target");

    expect( fsInferredLegacyTestKind(
      aOneRegion, { sUnitId: "t-old001" }, "test/named.test.js"
    )).toBe( "unit" );
    expect( fsInferredLegacyTestKind(
      aSameModuleManyRegions, { sUnitId: "t-old001" }, "test/named.test.js"
    )).toBe( "integration" );
    expect( fsInferredLegacyTestKind(
      aNoLinks, { sUnitId: "t-old001", sName: "unit test" },
      "test/unit.test.js"
    )).toBeNull();
    expect( fsInferredLegacyTestKind(
      aUnresolved, { sUnitId: "t-old001", sName: "integration test" },
      "test/integration.test.js"
    )).toBeNull();
  }
);

const faModelFor = ( vaRegion, vsPath, sTestReason = null ) => {
  const vaImplements = vaRegion.map(( aRegion ) => ({
    sKind: "implements", sReason: null, sId: aRegion.sId,
    sPath: aRegion.sPath, sPathCode: aRegion.sPath,
    nSourceStartLine: aRegion.nStart, nSourceEndLine: aRegion.nEnd
  }));
  const vaTestedBy = vsPath.map(( sPath ) => ({
    sKind: "tested-by", sReason: sTestReason, sTarget: "#t-old001",
    sPath, sPathCode: sPath, nSourceStartLine: 1, nSourceEndLine: 10
  }));
  return {
    vaCode: vsPath.map(( sPath ) => ({ sPath, sText: "const value = 1;\n" })),
    vaMarker: [],
    vaCodeRef: vaImplements.concat( vaTestedBy ),
    aLines: { vaImplements, vaTestedBy: [] }
  };
};
