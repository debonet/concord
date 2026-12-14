"use strict";

const { fvsLineAssignCode } = require(
  "../scripts/artifact-reference-remapping.js"
);

// @proves s-rmpj20
// @proves s-smwwmb
// @proves s-5nwcid
// @proves s-k3y8d5
/* {#ut-wqyq1g} */ test( "writes only eligible code links and leaves other text intact", () => {
  const sCode = [
    "// @implements m-impl01@1234567",
    "// @tested-by test/legacy.test.js#tu-deadbeef",
    "// @tested-by #ut-stable1",
    "const value = 1;",
    ""
  ].join( "\n" );
  const aFile = { sPath: "src/one.js", sText: sCode };
  const maWritten = new Map();
  const reader = {
    faFilesRead: () => ({ vaCiter: [ aFile ] }),
    fWriteText: ( sPath, sText ) => maWritten.set( sPath, sText )
  };
  const aModel = {
    vaCodeRef: [{
      sPath: "src/one.js", nLine: 1, bWell: true, sKind: "implements",
      sTarget: "m-impl01", sStamp: "1234567"
    }, {
      sPath: "src/one.js", nLine: 2, bWell: true, sKind: "tested-by",
      sTarget: "test/legacy.test.js#tu-deadbeef", sStamp: ""
    }],
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map([
      [ "impl01", [ { sId: "s-impl01" } ] ]
    ])
  };

  const vsReport = fvsLineAssignCode(
    reader, aModel,
    new Map([[ "test/legacy.test.js#tu-deadbeef", "#ut-stable2" ]])
  );

  expect( maWritten.get( "src/one.js" )).toBe(sCode.replace(
    "@implements m-impl01@1234567", "@implements s-impl01"
  ).replace(
    "test/legacy.test.js#tu-deadbeef", "#ut-stable2"
  ));
  expect( maWritten.get( "src/one.js" )).toContain( "// @tested-by #ut-stable1" );
  expect( vsReport ).toEqual([
    "src/one.js:1  m-impl01 -> s-impl01\n",
    "src/one.js:2  test/legacy.test.js#tu-deadbeef -> #ut-stable2\n"
  ]);
});
