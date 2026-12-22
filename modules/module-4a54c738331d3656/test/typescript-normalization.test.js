"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
const { fsCodeNormal } = require(
  "../../module-df1928771e9f36ba/project-index/scripts/code-text-normalization.js"
);
const fsNormalForFile = fCreateTypeScript({ fsCodeNormal }).fsNormal;

// @spec specs/concord-process.md
// @proves s-me9dys
/* {#it-qz0ia6} */ test( "TypeScript normalization removes comments outside literals", () => {
  const sSource = [
    'const line = "literal // remains"; // trailing comment',
    'const block = "/* literal remains */"; /* block comment */'
  ].join( "\n" );
  const sNormalized = fsNormalForFile( "src/comments.ts", sSource );

  expect( sNormalized ).toContain( '"literal // remains"' );
  expect( sNormalized ).toContain( '"/* literal remains */"' );
  expect( sNormalized ).not.toContain( "trailing comment" );
  expect( sNormalized ).not.toContain( "block comment" );
});

// @proves s-ofl0ov
/* {#it-m6ajmr} */ test( "TypeScript normalization removes syntax erased from runtime source", () => {
  const sSource = [
    "interface Shape { width: number; }",
    "type Width = number;",
    "const width: Width = 3;",
    "const asserted = width as Width;"
  ].join( "\n" );
  const sNormalized = fsNormalForFile( "src/shape.ts", sSource );

  expect( sNormalized ).not.toContain( "interface Shape" );
  expect( sNormalized ).not.toContain( "type Width" );
  expect( sNormalized ).not.toContain( ": Width" );
  expect( sNormalized ).not.toContain( "as Width" );
  expect( sNormalized ).toContain( "const width=3" );
  expect( sNormalized ).toContain( "const asserted=width" );
});

// @proves s-xsehoc
// @proves s-y95kc0
/* {#it-ofyv65} */ test( "TypeScript normalization preserves runtime syntax and literal contents", () => {
  const sSource = [
    'const value = object?.lookup?.("two  spaces // remain", 1);',
    'const block = "/* literal remains */";'
  ].join( "\n" );
  const sNormalized = fsNormalForFile( "src/runtime.ts", sSource );

  expect( sNormalized ).toContain(
    'object?.lookup?.("two  spaces // remain",1)'
  );
  expect( sNormalized ).toContain( '"/* literal remains */"' );

  const sTsx = 'const view = <p title="a  b">hello ,\n    world</p>;';
  const sTsxNormalized = fsNormalForFile( "src/view.tsx", sTsx );
  expect( sTsxNormalized ).toContain( 'title="a  b"' );
  expect( sTsxNormalized ).toContain( ">hello , world</p>" );
});
