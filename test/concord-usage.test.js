"use strict";

const assert = require( "assert" );
const { fzMain } = require( "../scripts/concord.js" );

// @proves s-6v1maj
/* {#ut-r7v0o7} */ test( "normal Concord help omits the retired spec-map command", () => {
  let sOut = "";
  let sErr = "";

  assert.strictEqual(
    fzMain( [], "/project", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }),
    0
  );
  assert.strictEqual( sErr, "" );
  assert.match( sOut, /usage: concord <utility>/ );
  assert.match( sOut, /diagnostics/ );
  assert.doesNotMatch( sOut, /spec-map/ );
});
