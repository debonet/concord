"use strict";

const { faParser } = require( "../../artifact-model/scripts/artifact-parser.js" );
const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const aMarkdownStructure = require(
  "../../artifact-model/scripts/artifact-markdown-structure.js"
);
const aReferenceSyntax = require( "../../artifact-model/scripts/artifact-reference-syntax.js" );
const { fvaSpecIncluded } = require(
  "../../project-index/scripts/specification-inclusion-expansion.js"
);
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );

const { faParseSpec } = faParser({
  aMarkdownStructure: { ...aMarkdownStructure, fvnLineStart },
  aReferenceSyntax
});

const fvaParsed = ( sParent ) => [ faParseSpec({
  sPath: "specs/inclusions.md",
  sText: [
    "# Inclusions", "",
    "* {#s-aaaaaa} " + sParent,
    "* {#s-bbbbbb} Prefix {s-aaaaaa} suffix.",
    "* {#s-cccccc} Wrap {s-bbbbbb} ending.",
    "* {#s-dddddd} Keep {s-zzzzzz} unresolved."
  ].join( "\n" )
}) ];

// @proves s-m9w2vx
// @proves s-b4q8zt
// @proves s-0b7m1c
// @proves s-4w1s8q
// @proves s-fc4ubx
// @proves s-83mryk
/* {#it-5rshuy} */ test( "included statement text is normalized recursively before hashing", () => {
  const [ aIncluded ] = fvaSpecIncluded( fvaParsed( "Parent   text." ));
  const [ aParent, aChild, aGrandchild, aUnresolved ] = aIncluded.vaMarker;

  expect( aParent.sText ).toBe( "Parent text." );
  expect( aParent.sTextIncluded ).toBe( aParent.sText );
  expect( aChild.sTextIncluded ).toBe( "Prefix Parent text. suffix." );
  expect( aChild.sHash ).toBe( fsHashForText( "Prefix Parent text. suffix." ));
  expect( aGrandchild.sTextIncluded )
    .toBe( "Wrap Prefix Parent text. suffix. ending." );
  expect( aGrandchild.sHash )
    .toBe( fsHashForText( "Wrap Prefix Parent text. suffix. ending." ));
  expect( aUnresolved.sTextIncluded )
    .toBe( "Keep {s-zzzzzz} unresolved." );

  const [ aUpdated ] = fvaSpecIncluded( fvaParsed( "Other parent." ));
  expect( aUpdated.vaMarker[ 1 ].sHash ).not.toBe( aChild.sHash );
  expect( aUpdated.vaMarker[ 2 ].sHash ).not.toBe( aGrandchild.sHash );
});
