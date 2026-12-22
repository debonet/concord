"use strict";

const fCreateJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-dnog08
// @proves s-k9xdwy
// @proves s-xp3ei7
// @proves s-2t4tbs
// @proves s-1lzwxr
/* {#ut-54xf24} */ test( "declares the JavaScript reader name and test-file rules", () => {
  const aReader = fCreateJavaScript({
    fnLineAt: () => 0,
    fvaCallForRe: () => [],
    fsCodeNormal: ( sText ) => sText,
    fvaFollowsForCommentReader: () => []
  });

  expect( aReader.sName ).toBe( "javascript" );
  expect( aReader.vsExtension ).toEqual([ ".js", ".mjs", ".cjs", ".jsx" ]);
  expect( aReader.vsTestSuffix ).toEqual([ "js", "mjs", "cjs", "jsx" ]);
  expect( aReader.fbHasTestFiles()).toBe( true );

  const sText = 'const value = "source text";\n// @implements s-aaaaaa@1234567\n';
  const aSource = aReader.faSource( sText, "src/value.js" );
  expect( aSource.sMasked ).toHaveLength( sText.length );
  expect( aSource.sMasked.slice( 0, sText.indexOf( "\n" )))
    .toBe( 'const value = "           ";' );
  expect( aSource.sMasked.slice( sText.indexOf( "\n" ) + 1 ))
    .toBe( " ".repeat( "// @implements s-aaaaaa@1234567".length ) + "\n" );
  expect( aSource.asnComment ).toEqual(new Set([
    sText.indexOf( "// @implements" )
  ]));
});
