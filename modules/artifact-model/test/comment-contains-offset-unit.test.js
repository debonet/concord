"use strict";

const { fbCommentContainsOffset } = require(
  "../scripts/source-text-utilities.js"
);

// @proves s-2rv8zj
/* {#ut-by2q7l} */ test( "recognizes offsets inside supported comment forms", () => {
  const sLine = "// marker\ncode";
  expect( fbCommentContainsOffset( sLine, [ 0 ], 2 )).toBe( true );
  expect( fbCommentContainsOffset( sLine, [ 0 ], 8 )).toBe( true );
  expect( fbCommentContainsOffset( sLine, [ 0 ], 9 )).toBe( false );
  expect( fbCommentContainsOffset( "# marker\ncode", [ 0 ], 3 )).toBe( true );

  const sNested = "/* outer /* nested */ tail */ code";
  expect( fbCommentContainsOffset( sNested, [ 0 ], 17 )).toBe( true );
  expect( fbCommentContainsOffset(
    sNested, [ 0 ], sNested.indexOf( " code" ) + 1
  )).toBe( false );

  const sHtml = "<!-- marker --> code";
  expect( fbCommentContainsOffset( sHtml, [ 0 ], 5 )).toBe( true );
  expect( fbCommentContainsOffset(
    sHtml, [ 0 ], sHtml.indexOf( " code" ) + 1
  )).toBe( false );
  expect( fbCommentContainsOffset( "plain text", [ 0 ], 2 )).toBe( false );
  expect( fbCommentContainsOffset( sLine, [ 5 ], 2 )).toBe( false );
});
