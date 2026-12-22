"use strict";

const fCreateTypeScript = require( "../modules/module-4a54c738331d3656/scripts/languages/typescript.js" );

// @proves s-lwbls1
// @proves s-z7g07z
/* {#it-cepn2p} */ test( "TypeScript source masking ignores JSX literal and comment lookalikes", () => {
  const aReader = fCreateTypeScript({});
  const sText = [
    'const view = <Panel title="@implements s-literal">hello \' " // @proves s-text</Panel>;',
    "const comment = <Panel>{/* @implements s-jsx-comment */}</Panel>;",
    "// @implements s-real@1234567",
    "const value: number = 1;",
    ""
  ].join( "\n" );
  const aSource = aReader.faSource( sText, "src/view.tsx" );

  expect( aSource.sMasked ).toHaveLength( sText.length );
  expect( aSource.asnComment ).toEqual(new Set([
    sText.indexOf( "// @implements s-real" )
  ]));
  expect( aSource.sMasked ).not.toContain( "@implements s-jsx-comment" );
  expect( aSource.sMasked ).not.toContain( "@implements s-literal" );
  expect( aSource.sMasked ).not.toContain( "@implements s-real" );
});

// @proves s-4a649q
/* {#it-re2r1a} */ test( "TypeScript comment reading returns JavaScript line and block comments", () => {
  const aReader = fCreateTypeScript({});
  const sText = [
    'const text = "// @implements s-string";',
    "// @implements s-line@1234567",
    "/* @tested-by #ut-example */",
    ""
  ].join( "\n" );
  const [ vnComment, vnCommentBlock ] = aReader.ftComments({
    sPath: "src/directives.ts", sText
  });

  expect( vnComment ).toEqual([ sText.indexOf( "// @implements s-line" )]);
  expect( vnCommentBlock ).toContain( sText.indexOf( "/* @tested-by" ));
  expect( vnComment ).not.toContain( sText.indexOf( "// @implements s-string" ));
});
