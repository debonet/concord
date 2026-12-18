"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord.js" );

// @spec specs/command-architecture.md
// @proves s-6v1maj
/* {#ut-fa871r} */ test( "the retired command is rejected", () => {
  let sErr = "";
  assert.strictEqual( fzMain(
    [ "spec-map", "--help" ], "/project", () => {}, ( s ) => { sErr += s; }
  ), 2 );
  assert.match( sErr, /usage: concord <utility>/ );
});

// @proves s-6v1maj
/* {#ut-6n2yei} */ test( "the retired binary is absent", () => {
  assert.strictEqual( fs.existsSync( path.join( __dirname, "../../../bin/spec-map" )), false );
  let sErr = "";
  assert.strictEqual( fzMain(
    [ "spec-map", "--help" ], "/project", () => {}, ( s ) => { sErr += s; }
  ), 2 );
  assert.match( sErr, /usage: concord <utility>/ );
});
