// @spec specs/spec-map-line-types.md
"use strict";

const assert = require( "assert" );
const {
  sTypeLine, sTypeRoot, sTypeTargeted, asNameForType
} = require( "../scripts/spec-map-index.js" );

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
