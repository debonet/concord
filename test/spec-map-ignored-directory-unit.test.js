"use strict";

const path = require( "path" );
const { fbPathIgnored } = require( "../scripts/spec-map-index.js" );

// @proves s-bpzckm
/* {#ut-6efnfk} */ test( "ignores matching directory segments at any depth only", () => {
  expect( fbPathIgnored(
    path.join( "packages", "alpha", "generated", "file.js" ),
    [ "generated" ]
  )).toBe( true );
  expect( fbPathIgnored(
    path.join( "packages", "alpha", "generated-file.js" ), [ "generated" ]
  )).toBe( false );
  expect( fbPathIgnored(
    path.join( "packages", "alpha", "src", "file.js" ), []
  )).toBe( false );
});
