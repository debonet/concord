"use strict";

const fCreateRust = require( "../scripts/languages/rust.js" );

// @proves s-rh750h
/* {#ut-k3qxte} */ test( "Rust reading is exported by its dedicated language module", () => {
  expect( require.resolve( "../scripts/languages/rust.js" ))
    .toMatch( /[\\/]scripts[\\/]languages[\\/]rust\.js$/ );
  expect( fCreateRust.sLanguageName ).toBe( "rust" );
  expect( fCreateRust.vsExtension ).toEqual([ ".rs" ]);
});

// @proves s-k9xdwy
/* {#ut-stwpfx} */ test( "Rust language reader declares its name", () => {
  expect( fCreateRust({}).sName ).toBe( "rust" );
});
