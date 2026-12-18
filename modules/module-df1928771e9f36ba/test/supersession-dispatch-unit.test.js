"use strict";

const { afsQueryForFlag, fsSupersession } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-nx9ksh
// @proves s-e7c28b
/* {#ut-8v90ai} */ test( "routes the supersession query flag to its formatter", () => {
  expect( afsQueryForFlag[ "--supersession" ]).toBe( fsSupersession );
});
