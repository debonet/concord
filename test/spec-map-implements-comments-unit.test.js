"use strict";

const {
  reImplementsText, reImplementsLine, reImplementsLoose
} = require( "../scripts/spec-map-index.js" );

// @proves s-5un01z
/* {#ut-3hkq1h} */ test( "implementation directive patterns recognize the JavaScript comment form", () => {
  const sPayload = "@implements s-abc123@abcdef1";
  expect( reImplementsText.test( sPayload )).toBe( true );
  expect( reImplementsText.test( "@tested-by test/a.test.js" )).toBe( false );
  expect( Array.from( reImplementsLine.exec( "// " + sPayload ))).toEqual([
    "// " + sPayload,
    "s-abc123",
    "abcdef1"
  ]);
  expect( reImplementsLine.test( "// " + sPayload + " trailing" )).toBe( false );
  expect( Array.from( reImplementsLoose.exec( sPayload ))).toEqual([
    sPayload,
    "s-abc123",
    "abcdef1"
  ]);
  expect( Array.from( reImplementsLoose.exec( "@implements s-abc123@ghijk" ))).toEqual([
    "@implements s-abc123@",
    "s-abc123",
    ""
  ]);
});
