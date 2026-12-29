"use strict";

const { aFormLink } = require( "../scripts/test-directive-syntax.js" );
const { reText: reLinkText, reLine: reLinkLine, reLoose: reLinkLoose } = aFormLink;

// @proves s-pyfix2
// @proves s-5un01z
/* {#ut-to2xbg} */ test( "aFormLink accepts only the declared complete and legacy forms", () => {
  expect( reLinkText.test( "  @proves" )).toBe( true );
  expect( reLinkText.test( "@provesx s-abc123" )).toBe( true );
  expect( reLinkText.test( "// @proves s-abc123" )).toBe( false );

  expect( Array.from( reLinkLine.exec( "$$$CONCORD$$$ @proves s-abc123" )))
    .toEqual([ "$$$CONCORD$$$ @proves s-abc123", "s-abc123", undefined ]);
  expect( Array.from( reLinkLine.exec( "  $$$CONCORD$$$ @proves s-abc123@abcdef1  " )))
    .toEqual([ "  $$$CONCORD$$$ @proves s-abc123@abcdef1  ", "s-abc123", "abcdef1" ]);
  expect( reLinkLine.test( "$$$CONCORD$$$ @proves s-abc12" )).toBe( false );
  expect( reLinkLine.test( "$$$CONCORD$$$ @proves s-abc123@abcdef12" )).toBe( false );
  expect( reLinkLine.test( "$$$CONCORD$$$ @proves s-abc123 trailing" )).toBe( false );

  expect( Array.from( reLinkLoose.exec( "@proves s-abc123@bad" )))
    .toEqual([ "@proves s-abc123@bad", "s-abc123", "bad" ]);
  expect( Array.from( reLinkLoose.exec( "@proves s-@bad" )))
    .toEqual([ "@proves s-@bad", "s-", "bad" ]);
});
