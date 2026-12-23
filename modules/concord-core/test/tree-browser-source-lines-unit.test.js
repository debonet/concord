"use strict";

const assert = require( "assert" );
const { fsWithoutGeneratedLeadingLine } = require(
  "../scripts/tree-browser-source-lines.js"
);

// @proves s-b7m4q2
/* {#ut-9j0psp} */ test( "removes one wrapper-only leading line without shifting source", () => {
  assert.strictEqual( fsWithoutGeneratedLeadingLine( "\nfirst\nsecond\n" ),
    "first\nsecond\n" );
  assert.strictEqual( fsWithoutGeneratedLeadingLine( "first\nsecond\n" ),
    "first\nsecond\n" );
  assert.strictEqual( fsWithoutGeneratedLeadingLine( "\n\nfirst\n" ),
    "\nfirst\n" );
});
