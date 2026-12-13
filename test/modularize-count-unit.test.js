"use strict";

const assert = require( "assert" );
const { fzCount } = require( "../scripts/modularize-count.js" );

// @proves s-g0swg3
/* {#ut-n4350u} */ test( "modularize count mode writes only the current numeric recommendation count", () => {
  let sOut = "";
  const nExit = fzCount({ sMode: "count" }, { vaOpen: [{}, {}, {}] },
    ( s ) => { sOut += s; });
  assert.strictEqual( nExit, 0 );
  assert.strictEqual( sOut, "3\n" );
  assert.strictEqual( fzCount({ sMode: "summary" }, { vaOpen: [] },
    () => { throw new Error( "wrong mode wrote output" ); }), null );
});
