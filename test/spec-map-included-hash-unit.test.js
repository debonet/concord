"use strict";

const {
  faParseSpec, fvaSpecIncluded, fsHashForText
} = require( "../scripts/spec-map-index.js" );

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

// @proves s-qln1ta
// @proves s-fc4ubx
// @proves s-83mryk
/* {#ut-5rshuy} */ test( "included statement text is normalized recursively before hashing", () => {
  const [ aIncluded ] = fvaSpecIncluded( fvaParsed( "Parent   text." ));
  const [ aParent, aChild, aGrandchild, aUnresolved ] = aIncluded.vaMarker;

  expect( aParent.sText ).toBe( "Parent text." );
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
