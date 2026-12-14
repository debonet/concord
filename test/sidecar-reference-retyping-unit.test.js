"use strict";

const { fvsLineAssignCode } = require(
  "../scripts/artifact-reference-remapping.js"
);

// @proves s-5nwcid
// @proves s-u2f7n7
// @proves s-k3y8d5
/* {#ut-n6x2q9} */ test(
  "rewrites a retyped sidecar reference through its reader", () => {
  const sPathCode = "src/artifact.bin";
  const sPathSidecar = sPathCode + ".concord";
  const aFile = {
    bSide: true,
    sPath: sPathCode,
    sPathSidecar,
    sTextSidecar: "@implements s-old001@1234567\n"
  };
  const aModel = {
    vaCodeRef: [{
      sPath: sPathSidecar,
      sPathCode,
      nLine: 1,
      sKind: "implements",
      sTarget: "s-old001",
      sStamp: "1234567",
      sReason: null,
      bWell: true
    }],
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map([
      [ "old001", [{ sId: "i-current" }]]
    ])
  };
  const maWritten = new Map();
  const reader = {
    faFilesRead: () => ({ vaCiter: [ aFile ] }),
    fWriteText: ( sPath, sText ) => maWritten.set( sPath, sText )
  };

  expect( fvsLineAssignCode( reader, aModel, new Map())).toEqual([
    "src/artifact.bin.concord:1  s-old001 -> i-current\n"
  ]);
  expect( maWritten.get( sPathSidecar )).toBe(
    "@implements i-current@1234567\n"
  );
});
