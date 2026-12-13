"use strict";

const { fvaMisplacedForFile } = require( "../scripts/spec-map-index.js" );

// @proves s-dkjdl0
/* {#ut-3r0lrr} */ test( "finds misplaced inline references after the file header", () => {
  const aFile = {
    sPath: "src/example.js",
    sText: [
      "// @implements s-abc123@1234567",
      "const value = 1; // @tested-by #ut-def456",
      "// @checks i-ghi789@abcdef0",
      ""
    ].join( "\n" )
  };

  expect( fvaMisplacedForFile( aFile, 1 )).toMatchObject([
    {
      sPath: "src/example.js",
      nLine: 2,
      sKind: "tested-by",
      sTarget: "#ut-def456",
      bWell: false,
      bMisplaced: true
    }
  ]);
});
