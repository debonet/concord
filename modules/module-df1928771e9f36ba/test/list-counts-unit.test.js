"use strict";

const { fbListCounts } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/artifact-model.md
// @proves s-tdw4gj
/* {#ut-x59mau} */ test( "only requires list findings when the spec and statement list are complete", () => {
  expect( fbListCounts( { bComplete: false }, { bComplete: false })).toBe( true );
  expect( fbListCounts( { bComplete: false }, { bComplete: true })).toBe( false );
  expect( fbListCounts( { bComplete: true }, { bComplete: false })).toBe( true );
  expect( fbListCounts( { bComplete: true }, { bComplete: true })).toBe( true );
});
