"use strict";

const { fsCodeTextRetyped } = require( "../scripts/spec-map-index.js" );

// @proves s-m9jtjo
/* {#ut-hevg65} */ test( "rewrites only the named reference on its recorded line", () => {
  const sText = [
    "// @implements s-old.abc@1234567",
    "// @tested-by test/a.test.js#tu-deadbeef",
    "// @checks i-old@7654321",
    "// @implements s-old.abc@1234567",
    ""
  ].join( "\n" );
  const vaRef = [
    { nLine: 1, sKind: "implements", sTarget: "s-old.abc@1234567",
      sIdRetyped: "i-old.abc@1234567" },
    { nLine: 2, sKind: "tested-by", sTarget: "test/a.test.js#tu-deadbeef",
      sIdRetyped: "#ut-a1b2c3" },
    { nLine: 3, sKind: "checks", sTarget: "i-old@7654321",
      sIdRetyped: "s-new@7654321" }
  ];

  expect( fsCodeTextRetyped( sText, vaRef )).toBe([
    "// @implements i-old.abc@1234567",
    "// @tested-by #ut-a1b2c3",
    "// @checks s-new@7654321",
    "// @implements s-old.abc@1234567",
    ""
  ].join( "\n" ));
  expect( fsCodeTextRetyped( sText, [] )).toBe( sText );
});
