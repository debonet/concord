"use strict";

const { fbLineInSpan, fvsOpenAfter } = require(
  "../scripts/artifact-markdown-structure.js"
);

// @proves s-pwxuov
// @proves s-ytmdql
/* {#ut-70ss1m} */ test( "recognizes a code span at a line start using only its open block", () => {
  const vsOpen = [ "* A code span opens here: `text" ];
  expect( fvsOpenAfter( null, "bullet", vsOpen[ 0 ] )).toEqual( vsOpen );
  expect( fvsOpenAfter( vsOpen, "text", "continued text" )).toEqual([
    ...vsOpen, "continued text"
  ]);

  expect( fbLineInSpan(
    [ ...vsOpen, "continued text" ],
    [ "~~~", "the span closes here`." ],
    0
  )).toBe( true );

  expect( fbLineInSpan(
    [ "* A code span opens and closes: `text`" ],
    [ "~~~", "ordinary text" ],
    0
  )).toBe( false );

  expect( fbLineInSpan(
    [ "* An unclosed span begins here: `text" ],
    [ "~~~", "* a new block", "closes only later`" ],
    0
  )).toBe( false );

  expect( fvsOpenAfter( vsOpen, "heading", "## New block" )).toBe( null );
});
