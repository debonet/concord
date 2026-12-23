"use strict";

const { afsQueryForFlag } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-eel840
// @proves s-9d7b4a
/* {#ut-lq4til} */ test( "the hash query emits exactly the current statement hash and newline", () => {
  expect( afsQueryForFlag[ "--hash" ]({}, { sHash: "deadbee" }) )
    .toBe( "deadbee\n" );
});
