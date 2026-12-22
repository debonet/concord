"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );

// @proves s-rh750h
/* {#ut-cn9gms} */ test( "TypeScript reading is exported by its own language module", () => {
  expect( fCreateTypeScript.sLanguageName ).toBe( "typescript" );
  expect( typeof fCreateTypeScript.faProgramForPath ).toBe( "function" );
  expect( typeof fCreateTypeScript.faReadingForPath ).toBe( "function" );
});

// @proves s-k9xdwy
/* {#ut-e223hq} */ test( "TypeScript reader declares its language name", () => {
  expect( fCreateTypeScript({}).sName ).toBe( "typescript" );
});

// @proves s-k9xdwy
/* {#ut-t8vrtc} */ test( "TypeScript reader name is available on the language reader", () => {
  expect( fCreateTypeScript({}).sName ).toBe( "typescript" );
});

// @proves s-4a649q
/* {#ut-m0i7mk} */ test( "TypeScript comment offsets refer to original source positions", () => {
  const aReader = fCreateTypeScript({});
  const sText = [
    "type Box<T> = { value: T };",
    'const value: Box<string> = { value: "// string" };',
    "// line comment",
    "/* block comment */",
    ""
  ].join( "\n" );
  const [ vnComment, vnCommentBlock ] = aReader.ftComments({
    sPath: "src/value.ts", sText
  });

  expect( vnComment ).toEqual([ sText.indexOf( "// line comment" )]);
  expect( vnCommentBlock ).toEqual([ sText.indexOf( "/* block comment */" )]);
});

// @proves s-6iteu3
// @proves s-xp3ei7
/* {#ut-c47bsq} */ test( "TypeScript reading accepts only .ts and .tsx path suffixes", () => {
  expect( fCreateTypeScript.fbCanReadPath( "src/value.ts" )).toBe( true );
  expect( fCreateTypeScript.fbCanReadPath( "src/view.tsx" )).toBe( true );
  for( const sPath of [
    "src/file.js", "src/file.jsx", "src/file.TS", "src/file.tsx.js", "src/file"
  ]){
    expect( fCreateTypeScript.fbCanReadPath( sPath )).toBe( false );
  }
});

// @proves s-6iteu3
// @proves s-xp3ei7
/* {#ut-bjoewk} */ test( "TypeScript reader declares exactly its source extensions", () => {
  expect( fCreateTypeScript({}).vsExtension ).toEqual([ ".ts", ".tsx" ]);
});

// @proves s-6iteu3
/* {#ut-go48jz} */ test( "TypeScript parser accepts TypeScript source at a .ts path", () => {
  expect( fCreateTypeScript.faProgramForPath(
    "const value: number = 1;", "src/value.ts"
  )).not.toBeNull();
});
