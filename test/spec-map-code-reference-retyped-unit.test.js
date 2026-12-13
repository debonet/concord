"use strict";

const { fvaCodeReferenceRetyped } = require( "../scripts/spec-map-index.js" );

// @spec specs/spec-map-line-types.md
// @proves s-m9jtjo
/* {#ut-y9lmt2} */ test( "selects only well-formed code references that can be retyped", () => {
  const aModel = {
    avaMarkerForId: new Map([[ "s-current", [{ sId: "s-current" }]]]),
    avaMarkerForBody: new Map([
      [ "impl01", [{ sId: "s-impl01" }]],
      [ "check1", [{ sId: "i-check1" }]],
      [ "dupe01", [{ sId: "s-dupe01" }, { sId: "i-dupe01" }]]
    ])
  };
  const aFile = {
    sPath: "src/retyped.js",
    sText: [
      "// @implements m-impl01@1234567",
      "// @checks s-check1@abcdef0",
      "// @implements s-current@7654321",
      "// @implements m-dupe01@7654321",
      "// @tested-by test/legacy.test.js#tu-deadbeef",
      "// @tested-by test/unmapped.test.js#tu-deadbeef",
      "// @tested-by #ut-stable1",
      ""
    ].join( "\n" )
  };
  const maLegacyTarget = new Map([
    [ "test/legacy.test.js#tu-deadbeef", "#ut-ab12cd" ]
  ]);

  expect( fvaCodeReferenceRetyped( aModel, aFile, maLegacyTarget )
    .map(( aRef ) => [
      aRef.sKind, aRef.sTarget, aRef.sIdRetyped, aRef.nLine
    ])).toEqual([
    [ "implements", "m-impl01", "s-impl01", 1 ],
    [ "tested-by", "test/legacy.test.js#tu-deadbeef", "#ut-ab12cd", 5 ],
    [ "checks", "s-check1", "i-check1", 2 ]
  ]);
});
