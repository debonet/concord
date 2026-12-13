"use strict";

const {
  fbLegacySpecificationLinkHashes
} = require( "../scripts/specification-link-policy.js" );

// @proves s-33c561
// @proves s-c0f8db
// @proves s-48b70d
// @proves s-7f2d80
/* {#ut-9m5d3a} */ test( "accepts stamped specification links through the dated window only", () => {
  expect( fbLegacySpecificationLinkHashes( "2027-03-11" )).toBe( true );
  expect( fbLegacySpecificationLinkHashes( "2027-03-12" )).toBe( false );
  expect( fbLegacySpecificationLinkHashes( "2026-12-12" )).toBe( true );
});
