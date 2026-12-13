"use strict";

const { fsReasonForDuplicateTerm } = require( "../scripts/spec-map-index.js" );

const faDefinition = ( sTerm, sPath, nLine ) => ({
  sTerm,
  aMarker: { sPath, nLine }
});

// @proves s-atk0wi
/* {#ut-ncxv4z} */ test( "duplicate term reason names every other definition", () => {
  const aWidgetA = faDefinition( "The Widget", "specs/a.md", 5 );
  const aWidgetB = faDefinition( "widget", "specs/b.md", 7 );
  const aWidgetC = faDefinition( "WIDGET", "specs/c.md", 11 );

  expect( fsReasonForDuplicateTerm( aWidgetA, [ aWidgetA ])).toBe( null );
  expect( fsReasonForDuplicateTerm( aWidgetA, [ aWidgetA, aWidgetB ])).toBe(
    "term The Widget also defined at specs/b.md:7"
  );
  expect( fsReasonForDuplicateTerm(
    aWidgetA, [ aWidgetA, aWidgetB, aWidgetC ]
  )).toBe( "term The Widget also defined at specs/b.md:7, specs/c.md:11" );
});
