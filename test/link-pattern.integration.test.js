"use strict";

const { aFormLink } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/test-directive-syntax.js" );
const { reText: reLinkText, reLine: reLinkLine, reLoose: reLinkLoose } = aFormLink;

// @proves s-eawgvu
// @proves s-vz10aq
// @proves s-5un01z
/* {#it-vi3904} */ test( "proof-link patterns recognize complete comments and split parts", () => {
  expect( aFormLink ).toEqual({
    reText: /^\s*@proves/,
    reLine: /^\s*\/\/ @proves +([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?\s*$/,
    reLoose: /@proves\s+([a-z]-[a-z0-9]*)@?(\S*)/,
    bGuard: false
  });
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
});
