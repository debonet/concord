// @spec specs/artifact-markers.md
"use strict";

const assert = require( "assert" );
const {
  sTypeLine, sTypeRoot, sTypeTargeted, asNameForType
} = require( "../scripts/artifact-reference-syntax.js" );

// @proves s-fc5ccj
/* {#ut-gv8nwo} */ test( "the line-type policy defines all six recognized types and their roles", () => {
  assert.strictEqual( sTypeLine, "spdmig" );
  assert.strictEqual( sTypeRoot, "sm" );
  assert.strictEqual( sTypeTargeted, "p" );
  assert.deepStrictEqual( asNameForType, {
    s: "statement",
    p: "pointer",
    d: "definition",
    m: "motive",
    i: "interactive check",
    g: "guidance"
  });
});
