"use strict";

const { faCreateLanguageRegistry } = require(
  "../scripts/language-registry.js"
);

// @proves s-1cvro5
/* {#ut-070n42} */ test( "returns a reader classification or null when no reader applies", () => {
  const aRegistry = faCreateLanguageRegistry({
    ftCommentAt: jest.fn(() => [ 0, "// note", " note" ]),
    fsNormal: ( sText ) => sText,
    fsCodeNormal: ( sText ) => sText
  });
  const sSource = 'const value = "text";';
  const vsClass = aRegistry.fvsClassForFile( "src/example.js", sSource );

  expect( vsClass ).toHaveLength( sSource.length );
  expect( vsClass[ sSource.indexOf( "text" )]).toBe( "l" );
  expect( aRegistry.fvsClassForFile( "src/example.unknown", sSource ) )
    .toBeNull();
});
