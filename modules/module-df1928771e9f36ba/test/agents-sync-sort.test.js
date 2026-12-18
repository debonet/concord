"use strict";

const { fsRecordText } = require( "../scripts/agents-sync.js" );

// @proves s-j789n1
/* {#ut-o4jhlm} */ test( "record text sorts keys regardless of entry order", () => {
  expect( fsRecordText({
    "zeta.md": "z", "alpha.md": "a", "beta.md": "b"
  })).toBe( '{\n  "alpha.md": "a",\n  "beta.md": "b",\n  "zeta.md": "z"\n}\n' );
});
