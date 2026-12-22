"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );
const { fsCodeNormal } = require(
  "../../module-df1928771e9f36ba/project-index/scripts/code-text-normalization.js"
);

// @spec specs/concord-process.md
// @proves s-me9dys
// @proves s-ofl0ov
// @proves s-xsehoc
// @proves s-y95kc0
// @proves s-ytxfg0
/* {#ut-zt7zwy} */ test( "TypeScript fsNormal removes comments and types while preserving runtime and normalizing TSX whitespace", () => {
  const sSource = [
    "// removable line comment",
    "/* removable block comment */",
    "interface Shape { width: number; }",
    "type Width = number;",
    "const width: Width = 3;",
    'const value = object?.lookup?.("two  spaces // remain");',
    'const view = <p title="a  b">hello ,',
    "    world</p>;"
  ].join( "\n" );
  const sNormalized = fCreateTypeScript({ fsCodeNormal })
    .fsNormal( "src/view.tsx", sSource );

  expect( sNormalized ).not.toContain( "removable line comment" );
  expect( sNormalized ).not.toContain( "removable block comment" );
  expect( sNormalized ).not.toContain( "interface Shape" );
  expect( sNormalized ).not.toContain( "type Width" );
  expect( sNormalized ).not.toContain( ": Width" );
  expect( sNormalized ).toContain( "const width=3" );
  expect( sNormalized ).toContain(
    'object?.lookup?.("two  spaces // remain")'
  );
  expect( sNormalized ).toContain( 'title="a  b"' );
  expect( sNormalized ).toContain( ">hello , world</p>" );
});
