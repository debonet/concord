"use strict";

const { afsQueryForFlag, fsCandidates } = require( "./spec-map-report-api.js" );

// @proves s-ti48q4
/* {#ut-hfsmmx} */ test( "the candidates flag selects the candidates ranking handler", () => {
  expect( afsQueryForFlag[ "--candidates" ]).toBe( fsCandidates );
});
