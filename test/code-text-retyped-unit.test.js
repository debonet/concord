"use strict";

const { fvsLineAssignCode } = require(
  "../scripts/artifact-reference-remapping.js"
);

// @proves s-kfjm7a
/* {#ut-hevg65} */ test( "rewrites only the named reference on its recorded line", () => {
  const sText = [
    "// @implements s-old.abc@1234567",
    "// @tested-by test/a.test.js#tu-deadbeef",
    "// @checks i-old@7654321",
    "// @implements s-old.abc@1234567",
    ""
  ].join( "\n" );
  const vaRef = [
    { nLine: 1, sKind: "implements", sTarget: "s-old.abc",
      sStamp: "1234567" },
    { nLine: 2, sKind: "tested-by",
      sTarget: "test/a.test.js#tu-deadbeef", sStamp: "" },
    { nLine: 3, sKind: "checks", sTarget: "i-old", sStamp: "7654321" }
  ];

  const maWritten = new Map();
  const reader = {
    faFilesRead: () => ({ vaCiter: [{ sPath: "src/retyped.js", sText }]}),
    fWriteText: ( sPath, sWritten ) => maWritten.set( sPath, sWritten )
  };
  const aModel = {
    vaCodeRef: vaRef.map(( aRef ) => ({
      ...aRef, sPath: "src/retyped.js", bWell: true
    })),
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map([
      [ "old.abc", [{ sId: "i-old.abc" }]],
      [ "old", [{ sId: "s-new" }]]
    ])
  };

  fvsLineAssignCode( reader, aModel, new Map([
    [ "test/a.test.js#tu-deadbeef", "#ut-a1b2c3" ]
  ]));

  expect( maWritten.get( "src/retyped.js" )).toBe([
    "// @implements i-old.abc@1234567",
    "// @tested-by #ut-a1b2c3",
    "// @checks s-new",
    "// @implements s-old.abc@1234567",
    ""
  ].join( "\n" ));
  maWritten.clear();
  const aUnchangedModel = {
    ...aModel, vaCodeRef: [], avaMarkerForBody: new Map()
  };
  fvsLineAssignCode( reader, aUnchangedModel, new Map());
  expect( maWritten.has( "src/retyped.js" )).toBe( false );
});
