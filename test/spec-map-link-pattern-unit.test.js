"use strict";

const {
  reLinkText,
  reLinkLine,
  reLinkLoose,
  reLinkPart,
  sReasonPartLink,
  sReasonPartList
} = require( "../scripts/spec-map-index.js" );

// @proves s-eawgvu
// @proves s-5un01z
/* {#ut-vi3904} */ test( "proof-link patterns recognize complete comments and split parts", () => {
  const sLink = "// @proves s-abc123@abcdef1";
  expect( reLinkText.test( "  @proves" )).toBe( true );
  expect( reLinkText.test( "@guards" )).toBe( false );
  expect( Array.from( reLinkLine.exec( sLink ))).toEqual([
    sLink, "s-abc123", "abcdef1"
  ]);
  expect( reLinkLine.test( sLink + " trailing" )).toBe( false );
  expect( Array.from( reLinkLoose.exec( "@proves s-abc123@bad" ))).toEqual([
    "@proves s-abc123@bad", "s-abc123", "bad"
  ]);

  expect( Array.from( reLinkPart.exec(
    "  // @proves s-abc123 part=first"
  ))).toEqual([
    "  // @proves s-abc123 part=first",
    "  // @proves ",
    "s-abc123",
    "first"
  ]);
  expect( Array.from( reLinkPart.exec(
    "// @guards s-abc123 part=second"
  ))).toEqual([
    "// @guards s-abc123 part=second",
    "// @guards ",
    "s-abc123",
    "second"
  ]);
  expect( reLinkPart.test( "// @proves s-abc123" )).toBe( false );
  expect( sReasonPartLink ).toBe(
    "part link: --split-parts splits it into derived statements"
  );
  expect( sReasonPartList ).toBe(
    "part list: --split-parts splits it into derived statements"
  );
});
