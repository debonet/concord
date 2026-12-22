"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );

// @proves s-rv4wbq
// @proves s-lwbls1
// @proves s-z7g07z
// @proves s-1lzwxr
/* {#ut-soyybk} */ test( "TypeScript source reading accepts directives from line comments", () => {
  const sText = 'const value = "// @implements s-aaaaaa@1234567";\n';
  const aSource = fCreateTypeScript({}).faSource( sText, "src/value.ts" );

  expect( aSource.asnComment ).toEqual(new Set());

  const sBlock = "/* @implements s-block@1234567 */\nconst value = 1;\n";
  expect(
    fCreateTypeScript({}).faSource( sBlock, "src/value.ts" ).asnComment
  ).toEqual(new Set());

  const sTsx = [
    'const view = <Panel title="@implements s-literal">text \' " // @proves s-text</Panel>;',
    "const comment = <Panel>{/* @implements s-jsx-comment */}</Panel>;",
    "// @implements s-real@1234567",
    ""
  ].join( "\n" );
  const aTsxSource = fCreateTypeScript({}).faSource( sTsx, "src/view.tsx" );

  expect( aTsxSource.sMasked ).toHaveLength( sTsx.length );
  expect( aTsxSource.asnComment ).toEqual(new Set([
    sTsx.indexOf( "// @implements s-real" )
  ]));
  expect( aTsxSource.sMasked ).not.toContain( "@implements s-jsx-comment" );
  expect( aTsxSource.sMasked ).not.toContain( "@implements s-literal" );
  expect( aTsxSource.sMasked ).not.toContain( "@implements s-real" );
});
