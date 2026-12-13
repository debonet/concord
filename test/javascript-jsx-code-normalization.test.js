"use strict";

const fJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-6t6hbx
/* {#it-vmokl3} */ test( "JavaScript normalizer receives JSX text and attribute classifications", () => {
  const sSource = "const e = <p title=\"a  b\">Hello ,\n    world</p>;";
  const aReader = fJavaScript({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass })
  });

  const aNormal = aReader.fsNormal( "src/example.jsx", sSource );
  const nText = sSource.indexOf( "Hello" );
  const nTextEnd = sSource.indexOf( "</p>" );
  const nAttribute = sSource.indexOf( "a  b" );

  expect( aNormal.sText ).toBe( sSource );
  expect( aNormal.vsClass.slice( nText, nTextEnd ).every(
    ( sClass ) => sClass === "j"
  )).toBe( true );
  expect( aNormal.vsClass.slice( nAttribute, nAttribute + 4 ))
    .toEqual([ "l", "l", "l", "l" ]);
});
