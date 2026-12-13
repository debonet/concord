"use strict";

const assert = require( "assert" );
const { fsFileDetail } = require( "../scripts/context.js" );

// @proves s-2ci94r
/* {#ut-6e07c1} */ test( "file-wide context detail contains every original source line", () => {
  assert.strictEqual( fsFileDetail({
    bSide: false,
    sText: "first line\nsecond line\n"
  }), "1: first line\n2: second line\n3: " );

  assert.strictEqual( fsFileDetail({
    bSide: true,
    sText: "virtual sidecar view\n",
    sTextTarget: "original first line\noriginal second line\n"
  }), "1: original first line\n2: original second line\n3: " );
});
