"use strict";

const fTypeScript = require( "../scripts/languages/typescript.js" );

// @spec specs/concord-process.md
// @proves s-6iteu3
// @proves s-ofl0ov
// @proves s-lwbls1
/* {#it-s9vb8j} */ test( "TypeScript reading erases type syntax and classifies TSX literals", () => {
  const sTs = "type Item = string;\nconst value: Item = \"runtime\";";
  const aTsReading = fTypeScript.faReadingForPath( sTs, "src/value.ts" );
  expect( aTsReading.sSource ).not.toContain( "type Item" );
  expect( aTsReading.sSource ).toContain( "const value" );
  expect( aTsReading.sSource ).toContain( '"runtime"' );

  const sTsx = 'const view = <p title="a // b">text \' // </p>;';
  const aTsxReading = fTypeScript.faReadingForPath( sTsx, "src/view.tsx" );
  expect( aTsxReading.vsJsx[ sTsx.indexOf( "text" )]).toBe( "j" );
  expect( aTsxReading.vsJsx[ sTsx.indexOf( "a // b" )]).toBe( "s" );
  expect( aTsxReading.vsJsx[ sTsx.indexOf( "<p" )]).toBe( "t" );
  expect( aTsxReading.sBlanked.slice( sTsx.indexOf( "text" ), sTsx.indexOf( "</p>" ))
    .trim() ).toBe( "" );

  const sInvalid = "const = ;";
  expect( fTypeScript.faReadingForPath( sInvalid, "src/broken.tsx" )).toEqual({
    sSource: sInvalid, sBlanked: sInvalid, vsJsx: null
  });
});
