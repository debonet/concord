"use strict";

const { fvsLineAssignCode } = require(
  "../scripts/artifact-reference-remapping.js"
);

// @spec specs/artifact-markers.md
// @proves s-5nwcid
/* {#ut-y9lmt2} */ test( "selects only well-formed code references that can be retyped", () => {
  const sPath = "src/retyped.js";
  const aFile = {
    sPath,
    sText: [
      "// @implements m-impl01@1234567",
      "// @checks s-check1@abcdef0",
      "// @implements s-current",
      "// @implements m-dupe01",
      "// @tested-by test/legacy.test.js#tu-deadbeef",
      "// @tested-by test/unmapped.test.js#tu-deadbeef",
      "// @tested-by #ut-stable1",
      ""
    ].join( "\n" )
  };
  const aModel = {
    avaMarkerForId: new Map([[ "s-current", [{ sId: "s-current" }]]]),
    avaMarkerForBody: new Map([
      [ "impl01", [{ sId: "s-impl01" }]],
      [ "check1", [{ sId: "i-check1" }]],
      [ "dupe01", [{ sId: "s-dupe01" }, { sId: "i-dupe01" }]]
    ]),
    vaCodeRef: [
      {
        sPath, sKind: "implements", sTarget: "m-impl01", sStamp: "1234567",
        bWell: true, nLine: 1
      },
      {
        sPath, sKind: "checks", sTarget: "s-check1", sStamp: "abcdef0",
        bWell: true, nLine: 2
      },
      {
        sPath, sKind: "implements", sTarget: "s-current", sStamp: "",
        bWell: true, nLine: 3
      },
      {
        sPath, sKind: "implements", sTarget: "m-dupe01", sStamp: "7654321",
        bWell: true, nLine: 4
      },
      {
        sPath, sKind: "tested-by",
        sTarget: "test/legacy.test.js#tu-deadbeef", sStamp: "",
        bWell: true, nLine: 5
      },
      {
        sPath, sKind: "tested-by",
        sTarget: "test/unmapped.test.js#tu-deadbeef", sStamp: "",
        bWell: true, nLine: 6
      },
      {
        sPath, sKind: "tested-by", sTarget: "#ut-stable1", sStamp: "",
        bWell: true, nLine: 7
      }
    ]
  };
  const maLegacyTarget = new Map([
    [ "test/legacy.test.js#tu-deadbeef", "#ut-ab12cd" ]
  ]);
  let sWritten;
  const reader = {
    faFilesRead: () => ({ vaCiter: [ aFile ] }),
    fWriteText: ( sWrittenPath, sText ) => {
      expect( sWrittenPath ).toBe( sPath );
      sWritten = sText;
    }
  };

  expect( fvsLineAssignCode( reader, aModel, maLegacyTarget )).toEqual([
    "src/retyped.js:1  m-impl01 -> s-impl01\n",
    "src/retyped.js:2  s-check1 -> i-check1\n",
    "src/retyped.js:5  test/legacy.test.js#tu-deadbeef -> #ut-ab12cd\n"
  ]);
  expect( sWritten.split( "\n" ).slice( 0, 7 )).toEqual([
    "// @implements s-impl01",
    "// @checks i-check1@abcdef0",
    "// @implements s-current",
    "// @implements m-dupe01",
    "// @tested-by #ut-ab12cd",
    "// @tested-by test/unmapped.test.js#tu-deadbeef",
    "// @tested-by #ut-stable1"
  ]);
});
