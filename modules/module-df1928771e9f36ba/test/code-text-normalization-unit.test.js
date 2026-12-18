"use strict";

const { fsCodeNormal } = require(
  "../scripts/code-text-normalization.js"
);

// @spec modules/module-df1928771e9f36ba/specs/code-text-normalization.md
// @proves s-e55201
/* {#ut-nrm4hv} */ test( "normalizes classified source text", () => {
  const sText = "alpha /*gone*/ beta   'two  spaces' <Box    />";
  const vsClass = Array( sText.length ).fill( "c" );
  const nQuote = sText.indexOf( "'" );
  const nQuoteEnd = sText.indexOf( "'", nQuote + 1 );
  for( let n = nQuote; n <= nQuoteEnd; n++ ){ vsClass[ n ] = "s";}
  const nJsx = sText.indexOf( "Box" ) + 3;
  for( let n = nJsx; n < sText.indexOf( "/>" ); n++ ){
    if( /\s/.test( sText[ n ])){ vsClass[ n ] = "j";}
  }
  const nComment = sText.indexOf( "/*gone*/" );
  for( let n = nComment; n < nComment + "/*gone*/".length; n++ ){
    vsClass[ n ] = "m";
  }

  expect( fsCodeNormal( sText, vsClass ))
    .toBe( "alpha beta'two  spaces'<Box />" );
});

// @proves s-zcb6gq
/* {#ut-iafj8d} */ test( "code normalization preserves literal whitespace and collapses code whitespace", () => {
  const sText = "alpha   beta ;  'two  spaces' <Comp    />";
  const vsClass = Array( sText.length ).fill( "c" );
  const nLiteralStart = sText.indexOf( "'" );
  const nLiteralEnd = sText.indexOf( "'", nLiteralStart + 1 );
  for( let n = nLiteralStart; n <= nLiteralEnd; n++ ){ vsClass[ n ] = "s";}
  const nJsxStart = sText.indexOf( "Comp" );
  for( let n = nJsxStart + 4; n < sText.indexOf( "/>" ); n++ ){
    if( /\s/.test( sText[ n ])){ vsClass[ n ] = "j";}
  }

  expect( fsCodeNormal( sText, vsClass )).toBe( "alpha beta;'two  spaces'<Comp />" );
});
