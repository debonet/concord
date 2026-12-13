// @spec specs/spec-map.md
"use strict";
const assert = require( "assert" );
const { fsReasonForSurface } = require( "../scripts/spec-map-index.js" );

const faToken = ( sType, sSurface ) => ({ sType, sSurface });

// @proves s-s0x8ie
// @proves s-ni7ark
// @proves s-xo5d9n
/* {#ut-zqy7fu} */ test( "accepts only one valid surface label on an included statement", () => {
  assert.strictEqual( fsReasonForSurface( faToken( "s", null ), 0 ), null );
  assert.strictEqual(
    fsReasonForSurface( faToken( "p", "browser" ), 1 ),
    "surface flag on a line of type pointer (p)"
  );
  assert.strictEqual(
    fsReasonForSurface( faToken( "s", "" ), 1 ),
    "surface flag with an empty label"
  );
  assert.strictEqual(
    fsReasonForSurface( faToken( "s", "browser,cli" ), 1 ),
    "surface flag with more than one label"
  );
  assert.strictEqual(
    fsReasonForSurface( faToken( "s", "Browser_1" ), 1 ),
    "surface flag with a label in another form"
  );
  assert.strictEqual( fsReasonForSurface( faToken( "s", "browser-2" ), 1 ), null );
  assert.strictEqual(
    fsReasonForSurface( faToken( "s", "browser" ), 0 ),
    "surface flag on a statement with no inclusion"
  );
});
