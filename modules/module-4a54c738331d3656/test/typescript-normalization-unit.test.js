"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
const { fsCodeNormal } = require(
  "../../module-df1928771e9f36ba/project-index/scripts/code-text-normalization.js"
);

// @proves s-me9dys
// @proves s-ytxfg0
// @proves s-ofl0ov
// @proves s-xsehoc
// @proves s-y95kc0
// @proves s-ijgfvl
/* {#it-udwqit} */ test( "TypeScript normalization erases types, removes comments, and preserves runtime and TSX text", () => {
  const sSource = [
    "// removable comment",
    "interface Shape { width: number; }",
    "type Width = number;",
    "const width: Width = 3; // trailing comment",
    'const value = object?.lookup?.("two  spaces // remain");',
    'const view = <p title="a  b">hello ,',
    "    world</p>;"
  ].join( "\n" );
  const sNormalized = fCreateTypeScript({ fsCodeNormal })
    .fsNormal( "src/view.tsx", sSource );
  const vsClass = fCreateTypeScript({ fsCodeNormal })
    .fvsClass( "src/view.tsx", sSource );

  expect( sNormalized ).not.toContain( "removable comment" );
  expect( sNormalized ).not.toContain( "trailing comment" );
  expect( sNormalized ).not.toContain( "interface Shape" );
  expect( sNormalized ).not.toContain( "type Width" );
  expect( sNormalized ).not.toContain( ": Width" );
  expect( sNormalized ).toContain( "const width=3" );
  expect( sNormalized ).toContain(
    'object?.lookup?.("two  spaces // remain")'
  );
  expect( sNormalized ).toContain( 'title="a  b"' );
  expect( sNormalized ).toContain( ">hello , world</p>" );
  expect( vsClass[ sSource.indexOf( "hello" )]).toBe( "j" );
  expect( vsClass[ sSource.indexOf( "a  b" )]).toBe( "l" );
  expect( vsClass[ sSource.indexOf( "value" )]).toBe( "c" );
});

// @proves s-ofl0ov
// @proves s-xsehoc
/* {#it-zt02hi} */ test( "TypeScript normalization removes erased types and preserves runtime syntax", () => {
  const sSource = "type Value = number;\nconst value: Value = 3;\n";
  const sNormalized = fCreateTypeScript({ fsCodeNormal }).fsNormal(
    "src/value.ts", sSource
  );

  expect( sNormalized ).not.toContain( "type Value" );
  expect( sNormalized ).toContain( "const value=3" );
});
