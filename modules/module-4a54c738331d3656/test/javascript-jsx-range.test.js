"use strict";

const assert = require( "node:assert/strict" );
const { ftRangeJsx, fsBlankedForRanges, fvsKindForJsx } = require(
  "../scripts/languages/javascript.js"
);

// @proves s-lwbls1
// @proves s-z7g07z
/* {#ut-hh0fvc} */ test( "JSX ranges distinguish literal text, attributes, tags and code holes", () => {
  assert.deepStrictEqual(
    ftRangeJsx({ type: "JSXOpeningElement", start: 2, end: 8 }, null),
    [ 2, 8, "t" ]
  );
  assert.deepStrictEqual(
    ftRangeJsx({ type: "JSXText", start: 8, end: 14 }, null),
    [ 8, 14, "j" ]
  );
  assert.deepStrictEqual(
    ftRangeJsx({ type: "StringLiteral", start: 15, end: 20 }, {
      type: "JSXAttribute"
    }),
    [ 15, 20, "s" ]
  );
  assert.deepStrictEqual(
    ftRangeJsx({ type: "JSXExpressionContainer", start: 21, end: 29 }, null),
    [ 22, 28, null ]
  );
  assert.strictEqual(
    ftRangeJsx({ type: "Identifier", start: 22, end: 27 }, null), null
  );
});

// @proves s-lwbls1
/* {#ut-4942s7} */ test( "JSX kind mapping preserves source offsets", () => {
  assert.deepStrictEqual(
    fvsKindForJsx( 7, [[ 1, 3, "j" ], [ 4, 6, "s" ]] ),
    [ null, "j", "j", null, "s", "s", null ]
  );
  assert.deepStrictEqual( fvsKindForJsx( 0, []), [] );
});

// @proves s-lwbls1
/* {#ut-hpq6g3} */ test( "JSX blanking replaces ranges while preserving source offsets and line endings", () => {
  assert.strictEqual(
    fsBlankedForRanges( "<Card>text</Card>", [[ 6, 10 ]]),
    "<Card>    </Card>"
  );
  assert.strictEqual(
    fsBlankedForRanges( "a\r\nbc\n", [[ 1, 5 ]]),
    "a\r\n  \n"
  );
  assert.strictEqual(
    fsBlankedForRanges( "abcd", [[ 1, 3 ], [ 2, 4 ]]),
    "a   "
  );
  assert.strictEqual( fsBlankedForRanges( "a\nb", []), "a\nb" );
  assert.strictEqual( fsBlankedForRanges( "", [[ 0, 0 ]]), "" );
});
