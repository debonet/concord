"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord.js" );

const sEntry = path.join( __dirname, "..", "bin", "spec-map" );

// @proves s-6v1maj
/* {#ut-06lrdx} */ test( "the legacy spec-map binary is removed", () => {
  assert.strictEqual( fs.existsSync( sEntry ), false );
  let sErr = "";
  assert.strictEqual( fzMain(
    [ "spec-map" ], "/project", () => {}, ( sText ) => { sErr += sText; }
  ), 2 );
  assert.match( sErr, /usage: concord <utility>/ );
});
