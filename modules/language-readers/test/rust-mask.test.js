"use strict";

const assert = require( "assert" );
const { ftMaskRust } = require( "../scripts/languages/index.js" );

// @proves s-z6r8qu
// @proves s-p069rs
// @proves s-wut129
// @proves s-m7xrlq
/* {#ut-ynnv84} */ test( "Rust masking separates nested comments, literals, and directive comments", () => {
  const sText = [
    'let escaped = "text \\" // still literal";',
    'let raw = r###"// raw text /* stays literal */"###;',
    'let byte = b"escaped \\" // still literal";',
    'let rawByte = br##"/* raw byte text */"##;',
    "let character = '\\'';",
    "let lifetime = &'a str;",
    "// @implements s-aaaaaa@abcdef0",
    "/// @implements s-bbbbbb@abcdef0",
    "//! @tested-by test/example.rs",
    "/* outer /* @checks i-cccccc@abcdef0 */ inner */",
    "/** @proves s-dddddd@abcdef0 */",
    ""
  ].join( "\n" );
  const [ sMasked, vnComment, vnCommentBlock, aRanges ] = ftMaskRust( sText );
  const nLine = sText.indexOf( "// @implements" );
  const nLineDoc = sText.indexOf( "/// @implements" );
  const nInnerBlock = sText.indexOf( "/* outer" );
  const nBlockDoc = sText.indexOf( "/** @proves" );
  const vsLiteral = [
    '"text \\" // still literal"',
    'r###"// raw text /* stays literal */"###',
    'b"escaped \\" // still literal"',
    'br##"/* raw byte text */"##',
    "'\\''"
  ];

  assert.strictEqual( sMasked.length, sText.length );
  assert.strictEqual( sMasked[ nLine ], " " );
  assert.strictEqual( sMasked[ nLineDoc ], " " );
  assert.strictEqual( sMasked[ nInnerBlock ], " " );
  assert.strictEqual( sMasked[ nBlockDoc ], " " );
  assert.deepStrictEqual( vnComment, [ nLine ] );
  assert.deepStrictEqual( vnCommentBlock, [ nInnerBlock ] );
  assert.strictEqual( aRanges.vtComment.length, 5 );
  assert.strictEqual( aRanges.vtLiteral.length, 5 );
  vsLiteral.forEach(( sLiteral ) => {
    const nStart = sText.indexOf( sLiteral );
    assert.notStrictEqual( nStart, -1 );
    assert.strictEqual(
      sMasked.slice( nStart, nStart + sLiteral.length ),
      " ".repeat( sLiteral.length )
    );
    assert.ok( aRanges.vtLiteral.some(([ nFrom, nTo ]) => (
      nFrom === nStart && nTo === nStart + sLiteral.length
    )));
  });
  assert.ok( sMasked.includes( "let lifetime = &'a str;" ) );
});
