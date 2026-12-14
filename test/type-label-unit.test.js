"use strict";

const { fsTypeLine, fsOnType } = require( "../scripts/artifact-reference-syntax.js" );

// @proves s-fc5ccj
/* {#ut-wa9851} */ test( "type labels use the checker names and preserve unknown types", () => {
  expect( fsTypeLine( "s" )).toBe( "statement (s)" );
  expect( fsTypeLine( "i" )).toBe( "interactive check (i)" );
  expect( fsTypeLine( "unknown-type" )).toBe( "unknown (unknown-type)" );
  expect( fsOnType( "reference", "g" )).toBe(
    "reference on a line of type guidance (g)"
  );
});
