"use strict";

const fCreateRust = require( "../scripts/languages/rust.js" );

// @proves s-zrjuk3
/* {#ut-haump1} */ test( "Rust header ends before the first code line, including inner attributes", () => {
  const aReader = fCreateRust({});
  const fHeader = ( sText ) => {
    const aSource = aReader.faSource( sText );
    return aReader.faHeader({
      ...aSource,
      sText,
      vsLine: sText.split( "\n" ),
      vsLineMasked: aSource.sMasked.split( "\n" )
    });
  };

  expect( fHeader( "// module note\n\n#![allow(dead_code)]\nfn main() {}\n" ))
    .toEqual({ nLineCode: 2, nLineDoc: 0 });
  expect( fHeader( "// module note\n\nfn main() {}\n" ))
    .toEqual({ nLineCode: 2, nLineDoc: 0 });
  expect( fHeader( "// only a comment\n" ))
    .toEqual({ nLineCode: 2, nLineDoc: 0 });
});
