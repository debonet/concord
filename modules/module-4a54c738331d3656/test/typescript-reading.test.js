"use strict";

const fTypeScript = require( "../scripts/languages/typescript.js" );

// @proves s-lwbls1
/* {#ut-15907i} */ test( "TypeScript reading classifies TSX literals and leaves expressions as code", () => {
  const sTsx = 'const view = <p title="@implements s-text">literal @proves s-text {value}</p>;';
  const aReading = fTypeScript.faReadingForPath( sTsx, "src/view.tsx" );
  const nTag = sTsx.indexOf( "<p" );
  const nAttribute = sTsx.indexOf( "@implements" );
  const nText = sTsx.indexOf( "literal" );
  const nExpression = sTsx.indexOf( "value" );

  expect( aReading.vsJsx[ nTag ]).toBe( "t" );
  expect( aReading.vsJsx[ nAttribute ]).toBe( "s" );
  expect( aReading.vsJsx[ nText ]).toBe( "j" );
  expect( aReading.vsJsx[ nExpression ]).toBeNull();
  expect( aReading.sBlanked.slice( nAttribute, nAttribute + 11 ).trim() )
    .toBe( "" );
  expect( aReading.sBlanked.slice( nText, nText + 7 ).trim() ).toBe( "" );
  expect( aReading.sBlanked.slice( nExpression, nExpression + 5 ) )
    .toBe( "value" );
});
