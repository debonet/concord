"use strict";

const assert = require( "assert" );
const { sTitleNoCode } = require( "./spec-map-report-api.js" );

// @proves s-ocpfpw
/* {#ut-iph78r} */ test( "interactive checks without implementations use the specified report heading", () => {
  assert.strictEqual(
    sTitleNoCode,
    "interactive checks with no implementation link"
  );
});
