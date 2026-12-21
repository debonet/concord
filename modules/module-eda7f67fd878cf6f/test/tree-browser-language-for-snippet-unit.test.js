"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "function fLanguageForSnippet( sPath ){" );
const nEnd = sBrowserScript.indexOf( "\n}", nStart ) + 2;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const fLanguageForSnippet = () => {
  const aContext = { module: { exports: null }};
  fRunBrowserSnippet(
    sFunction + "\nmodule.exports = fLanguageForSnippet;", aContext
  );
  return aContext.module.exports;
};

// @proves s-7buwlw
/* {#ut-wnyc9l} */ test( "source extensions select their Concord formatter or plain text", () => {
  const fLanguage = fLanguageForSnippet();
  const vaExpected = [
    [ "js", "javascript" ], [ "cjs", "javascript" ], [ "mjs", "javascript" ],
    [ "jsx", "javascript" ], [ "javascript", "javascript" ],
    [ "ts", "typescript" ], [ "cts", "typescript" ], [ "mts", "typescript" ],
    [ "tsx", "typescript" ], [ "typescript", "typescript" ], [ "css", "css" ],
    [ "html", "html" ], [ "htm", "html" ], [ "rs", "rust" ], [ "rust", "rust" ],
    [ "sh", "bash" ], [ "bash", "bash" ], [ "shell", "bash" ]
  ];

  vaExpected.forEach(([ sExtension, sLanguage ]) => {
    expect( fLanguage( `src/example.${sExtension}` )).toBe( sLanguage );
  });
  expect( fLanguage( "src/EXAMPLE.JS" )).toBe( "javascript" );
  expect( fLanguage( "README" )).toBe( null );
  expect( fLanguage( "src/example.unknown" )).toBe( null );
});
