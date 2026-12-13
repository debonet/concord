"use strict";

const { aListFence } = require( "./spec-map-report-api.js" );

// @proves s-cov7pg
/* {#ut-vgl79e} */ test( "registers unclosed-fence findings as informational list 18", () => {
  expect( aListFence.nList ).toBe( 18 );
  expect( aListFence.sKey ).toBe( "vaFenceUnclosed" );
  expect( aListFence.fsLine({
    sPath: "specs/example.md", nLine: 7, sText: "~~~text"
  })).toBe( "specs/example.md:7  ~~~text" );
});
