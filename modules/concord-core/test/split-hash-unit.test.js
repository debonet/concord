"use strict";

const { fsHashSplit } = require( "../../../test/migration-test-api.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );

// @proves s-6ujq8d
/* {#ut-fhcyn2} */ test( "refreshes a current split-link hash and preserves a stale one", () => {
  const sOriginal = "The base behavior applies.";
  const sOriginalHash = fsHashForText( sOriginal );
  const aSplit = { aMarker: { sHash: sOriginalHash, sTextIncluded: sOriginal }};

  expect( fsHashSplit( aSplit, "web", sOriginalHash ) )
    .toBe( fsHashForText( sOriginal + " applied to the web." ));
  expect( fsHashSplit( aSplit, "web", "deadbee" ) ).toBe( "deadbee" );
});
