"use strict";

const { ftCommentsForCiter } = require( "../scripts/spec-map-index.js" );

// @proves s-dkjdl0
/* {#ut-urtj3p} */ test( "returns supported-language comments and ignores code text", () => {
  const sText = "// @implements s-abc123@abcdef0\n"
    + "const value = 1; /* @tested-by #ut-abcdef */\n"
    + "const message = \"// @checks\";\n";
  expect( ftCommentsForCiter({ sPath: "src/a.js", sText })).toEqual([
    [ 0 ], [ sText.indexOf( "/*" ) ]
  ]);

  expect( ftCommentsForCiter({
    sPath: "src/unsupported.txt", sText
  })).toEqual([ [], [] ]);
});
