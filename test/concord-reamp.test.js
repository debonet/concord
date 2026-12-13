"use strict";

const assert = require( "assert" );
const { faResolveCommand } = require( "../scripts/concord.js" );

// @proves s-0ack85
// @proves s-uisfob
/* {#ut-e6xoh5} */ test( "deprecated reamp warns and resolves to remap", () => {
  let sWarning = "";
  const sCommand = faResolveCommand(
    [ "reamp" ], ( s ) => { sWarning += s; }
  );

  assert.strictEqual( sCommand, "remap" );
  assert.match( sWarning, /reamp is deprecated; use remap/ );
});
