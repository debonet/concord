"use strict";

const { faCreateLanguageRegistry } = require( "../scripts/language-registry.js" );

// @proves s-48cda2
// @proves s-82q5dm
// @proves s-6h2vqd
// @proves s-xo7f0b
// @proves s-p54hx2
// @proves s-7q4m9v
// @proves s-88af36
// @proves s-qx8v2a
/* {#it-lrzlmu} */ test( "registers one distinct reader for each language", () => {
  const vsName = [ "javascript", "typescript", "css", "html", "rust", "bash", "python" ];
  const ftCommentAt = jest.fn(() => [ 0, "// note", " note" ]);
  const fsNormal = jest.fn(( sText ) => `generic:${sText}`);
  const fsCodeNormal = jest.fn(( sText ) => `code:${sText}`);
  const aRegistry = faCreateLanguageRegistry({
    ftCommentAt, fsNormal, fsCodeNormal
  });
  const { maLanguage } = aRegistry;
  const vaReader = Array.from( maLanguage.values());

  expect( Array.from( maLanguage.keys())).toEqual( vsName );
  expect( vaReader.map(( aReader ) => aReader.sName )).toEqual( vsName );
  expect( new Set( vaReader.map(( aReader ) => aReader.sName )).size )
    .toBe( vsName.length );
  expect( vaReader.every(( aReader ) => (
    typeof aReader.ftComments === "function"
  ))).toBe( true );

  expect( aRegistry.faLanguageForPath( "src/example.ts" ).sName )
    .toBe( "typescript" );
  expect( aRegistry.faLanguageForPath( "src/example.unknown" )).toBeNull();
  expect( aRegistry.fsNormalForFile( "data/a.txt", " A  B " ))
    .toBe( "generic: A  B " );
  expect( aRegistry.fsNormalForFile( "src/a.js", "const a = 1;" ))
    .toBe( "code:const a = 1;" );
  expect( fsNormal ).toHaveBeenCalledWith( " A  B " );
  expect( fsCodeNormal ).toHaveBeenCalled();

  const sText = 'const text = "// not a comment";\n// a comment\n';
  const [ sMasked, asnComment ] = aRegistry.ftMaskForPath( sText, "src/a.js" );
  expect( sMasked ).toHaveLength( sText.length );
  expect( asnComment.size ).toBeGreaterThan( 0 );
  expect( sMasked ).not.toContain( "a comment" );
  expect( aRegistry.fvsClassForFile( "src/a.js", sText ) )
    .toHaveLength( sText.length );
  expect( aRegistry.fvsClassForFile( "src/a.unknown", sText )).toBeNull();

  aRegistry.maLanguage.get( "javascript" ).freCallWrapper({
    asnComment: new Set([ 0 ])
  }, { nLineCode: 1, nLineDoc: 0 });
  expect( ftCommentAt ).toHaveBeenCalledWith(
    { asnComment: expect.any( Set ) }, 0
  );

  expect( aRegistry.fbTestPathForLanguage(
    maLanguage.get( "javascript" ), "x.test.js"
  ) )
    .toBe( true );
  expect( aRegistry.fbTestPathForLanguage(
    maLanguage.get( "bash" ), "test_example.sh"
  ) )
    .toBe( true );
  expect( aRegistry.fbTestPathForLanguage(
    maLanguage.get( "python" ), "test_example.py"
  ) ).toBe( true );
});
