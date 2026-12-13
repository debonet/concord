"use strict";

const { maLanguage } = require( "../scripts/spec-map-index.js" );

// @spec specs/concord-process.md
// @proves s-3fzgrr
// @proves s-k9xdwy
// @proves s-p54hx2
// @proves s-rh750h
/* {#ut-lrzlmu} */ test( "registers one distinct reader for each language", () => {
  const vsName = [ "javascript", "typescript", "css", "html", "rust", "bash" ];
  const vaReader = Array.from( maLanguage.values());

  expect( Array.from( maLanguage.keys())).toEqual( vsName );
  expect( vaReader.map(( aReader ) => aReader.sName )).toEqual( vsName );
  expect( new Set( vaReader.map(( aReader ) => aReader.sName )).size )
    .toBe( vsName.length );
});
