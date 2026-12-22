"use strict";

const fTypeScript = require( "../scripts/languages/typescript.js" );

// @proves s-6iteu3
/* {#it-2vm1rl} */ test( "the TypeScript parser preserves TSX text and attribute strings", () => {
  const sSource = 'const view = <p title="a // b">text \' // </p>;';
  const aProgram = fTypeScript.faProgramForPath( sSource, "src/view.tsx" );
  const aElement = aProgram.body[ 0 ].declarations[ 0 ].init;

  expect( aProgram.type ).toBe( "Program" );
  expect( aElement.type ).toBe( "JSXElement" );
  expect( aElement.openingElement.attributes[ 0 ].value.value )
    .toBe( "a // b" );
  expect( aElement.children[ 0 ].value ).toBe( "text ' // " );
  expect( fTypeScript.faProgramForPath( "const value: number = 1;", "src/value.ts" ) )
    .not.toBeNull();
  expect( fTypeScript.faProgramForPath( "const value = 1;", "src/value.js" ) )
    .toBeNull();
  expect( fTypeScript.faProgramForPath( sSource, "src/view.jsx" ) ).toBeNull();
});
