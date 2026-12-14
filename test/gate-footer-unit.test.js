"use strict";

const {
  fsGateRefusalFooter, fsGatePassFooter
} = require( "../scripts/gate-footer-rendering.js" );
// @proves s-vl8e8z
// @proves s-u88ict
/* {#ut-e0jh27} */ test( "formats a refusal footer with the exact refusal-entry count", () => {
  expect( fsGateRefusalFooter( 3 )).toBe( "Gate: refused, 3 entries" );
});

// @proves s-x24lok
// @proves s-217nn4
/* {#ut-6qgyog} */ test( "formats the successful gate footer", () => {
  expect( fsGatePassFooter()).toBe( "Gate: pass" );
});
