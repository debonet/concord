"use strict";

const assert = require( "assert" );
const { fzMain } = require( "../scripts/concord.js" );

// @proves s-47x7b3
// @proves s-j8q3vf
/* {#ut-r7v0o7} */ test( "normal Concord help omits the deprecated spec-map command", () => {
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
