"use strict";

const { afsQueryForFlag, fsCandidates, fsSidAny } = require(
  "../../../test/diagnostic-test-api.js"
);

// @proves s-f4i8dl
/* {#ut-hfsmmx} */ test( "the candidates flag selects the candidates ranking handler", () => {
  expect( afsQueryForFlag[ "--candidates" ]).toBe( fsCandidates );
});

// @proves s-f4i8dl
/* {#ut-4p6afe} */ test( "the sid flag selects the statement detail handler", () => {
  expect( afsQueryForFlag[ "--sid" ]).toBe( fsSidAny );
});
