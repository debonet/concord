"use strict";

const { faModel } = require( "../scripts/spec-map-index.js" );

// @proves s-vwsyne
/* {#ut-loph47} */ test( "relationship index resolves specifications, implementation regions, and unit-test evidence", () => {
  const aModel = faModel({
    vaSpec: [{
      sPath: "specs/a.md",
      sText: "# A\n\n* {#s-abc123 <arch} A specification.\n"
    }],
    vaTest: [{
      sPath: "test/a.test.js",
      sText: [
        "// @proves s-abc123",
        "/* {#ut-abcdef} */ test(\"works\", () => {});",
        ""
      ].join( "\n" )
    }],
    vaCiter: [{
      sPath: "src/a.js",
      sText: [
        "// @implements s-abc123",
        "// @tested-by #ut-abcdef",
        "const a = 1;",
        ""
      ].join( "\n" )
    }]
  });

  expect( aModel.vaMarker.map(( aMarker ) => aMarker.sId ))
    .toEqual([ "s-abc123" ]);
  expect( aModel.vaCodeRef.map(( aRef ) => ({
    sKind: aRef.sKind,
    sId: aRef.sId,
    sTestUnitId: aRef.sTestUnitId,
    sReason: aRef.sReason
  }))).toEqual([
    { sKind: "implements", sId: "s-abc123", sTestUnitId: undefined, sReason: null },
    { sKind: "tested-by", sId: null, sTestUnitId: "ut-abcdef", sReason: null }
  ]);
  expect( aModel.vaTestParsed[ 0 ].vaLink.map(( aLink ) => ({
    sId: aLink.sId, sReason: aLink.sReason
  }))).toEqual([{ sId: "s-abc123", sReason: null }]);
  expect( aModel.vaTestParsed[ 0 ].vaTestIdentity.map(( aIdentity ) => ({
    sId: aIdentity.sId, sKind: aIdentity.sKind, bWell: aIdentity.bWell
  }))).toEqual([{ sId: "ut-abcdef", sKind: "unit", bWell: true }]);
});
