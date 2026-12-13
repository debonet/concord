"use strict";

const { afsQueryForFlag, fsSupersession } = require( "./spec-map-report-api.js" );

// @proves s-nx9ksh
// @proves s-lv9sfv
/* {#ut-8v90ai} */ test( "routes the supersession query flag to its formatter", () => {
  expect( afsQueryForFlag[ "--supersession" ]).toBe( fsSupersession );
});
