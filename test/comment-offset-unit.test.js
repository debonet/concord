"use strict";

const { fbCommentContainsOffset } = require(
  "../scripts/source-text-utilities.js"
);

// @proves s-2rv8zj
/* {#ut-06hg54} */ test( "comment offset detection respects supported comment boundaries", () => {
  const sLine = "code // marker\nafter";
  expect( fbCommentContainsOffset( sLine, [ 5 ], 10 )).toBe( true );
  expect( fbCommentContainsOffset( sLine, [ 5 ], sLine.indexOf( "after" ))).toBe( false );
  expect( fbCommentContainsOffset( "# marker", [ 0 ], 4 )).toBe( true );

  const sNested = "/* outer /* nested */ tail */ after";
  expect( fbCommentContainsOffset(
    sNested, [ 0 ], sNested.indexOf( "nested" )
  )).toBe( true );
  expect( fbCommentContainsOffset(
    sNested, [ 0 ], sNested.indexOf( "after" )
  )).toBe( false );
  expect( fbCommentContainsOffset( "/* unterminated", [ 0 ], 14 )).toBe( true );

  const sHtml = "<!-- marker --> after";
  expect( fbCommentContainsOffset(
    sHtml, [ 0 ], sHtml.indexOf( "marker" )
  )).toBe( true );
  expect( fbCommentContainsOffset(
    sHtml, [ 0 ], sHtml.indexOf( "after" )
  )).toBe( false );

  expect( fbCommentContainsOffset( "not a comment", [ 0 ], 2 )).toBe( false );
  expect( fbCommentContainsOffset( sLine, [], 10 )).toBe( false );
  expect( fbCommentContainsOffset( sLine, [ 20 ], 10 )).toBe( false );
});
