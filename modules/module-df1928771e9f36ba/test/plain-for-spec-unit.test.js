"use strict";

const { fsPlainForSpec } = require( "../../../test/query-test-api.js" );

// @spec specs/human-checks.md
// @proves s-3m5iin
// @proves s-4kpjgj
/* {#ut-thsiuo} */ test( "removes spec emphasis and code-span delimiters while preserving text", () => {
  expect( fsPlainForSpec(
    "**Look for** `**<dialog>**` and the value <dialog> & text."
  )).toBe( "Look for <dialog> and the value <dialog> & text." );
  expect( fsPlainForSpec( "Keep an unmatched ` and **bold** text." ))
    .toBe( "Keep an unmatched ` and bold text." );
});
