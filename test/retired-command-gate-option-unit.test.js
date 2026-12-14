"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord.js" );

// @proves s-6v1maj
/* {#ut-thd8bd} */ test( "the retired command and adapter are absent", () => {
  let sErr = "";
  expect( fzMain(
    [ "spec-map", "--gate" ], "/project", () => {},
    ( sText ) => { sErr += sText; }
  )).toBe( 2 );
  expect( sErr ).toContain( "usage: concord <utility>" );
  expect( fs.existsSync( path.join( __dirname, "..", "bin", "spec-map" )))
    .toBe( false );
  expect( fs.existsSync( path.join( __dirname, "..", "scripts", "spec-map.js" )))
    .toBe( false );
});
