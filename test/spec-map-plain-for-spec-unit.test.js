"use strict";

const { fsPlainForSpec } = require( "./spec-map-query-api.js" );

// @spec specs/spec-map-interactive.md
// @proves s-3m5iin
// @proves s-4kpjgj
/* {#ut-thsiuo} */ test( "removes spec emphasis and code-span delimiters while preserving text", () => {
  expect( fsPlainForSpec(
    "**Look for** `**<dialog>**` and the value <dialog> & text."
  )).toBe( "Look for <dialog> and the value <dialog> & text." );
  expect( fsPlainForSpec( "Keep an unmatched ` and **bold** text." ))
    .toBe( "Keep an unmatched ` and bold text." );
});
