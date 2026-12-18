"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nLanguageStart = sBrowserScript.indexOf(
  "function fLanguageForSnippet( sPath ){"
);
const nLanguageEnd = sBrowserScript.indexOf(
  "\n}\n\nfunction fAppendInlineMarkdown", nLanguageStart
) + 2;
const nStart = sBrowserScript.indexOf(
  "function fAppendHighlightedCode( eCode, sText, sLanguage, nStartLine = null ){"
);
const nEnd = sBrowserScript.indexOf(
  "\n}\n\n// @implements s-fnp72m", nStart
) + 2;
const sFunctions = sBrowserScript.slice( nLanguageStart, nLanguageEnd )
  + "\n" + sBrowserScript.slice( nStart, nEnd );

const faHighlighter = ( document ) => {
  const aContext = {
    module: { exports: null },
    document,
    fe( sTag, sText, sClass ){
      const eElement = document.createElement( sTag );
      if( sText !== null ){ eElement.textContent = sText;}
      if( sClass ){ eElement.className = sClass;}
      return eElement;
    }
  };
  vm.runInNewContext(
    sFunctions + "\nmodule.exports = { fAppendHighlightedCode, fRenderSelectedSnippet };",
    aContext
  );
  return aContext.module.exports;
};

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @proves s-7buwlw
/* {#ut-fw39mp} */ test( "highlights code tokens per Concord language and preserves source", () => {
  const aDom = new JSDOM( "<!doctype html><html><body></body></html>" );
  const { fAppendHighlightedCode: fHighlight, fRenderSelectedSnippet }
    = faHighlighter( aDom.window.document );
  const vaExample = [
    [ "javascript", "const answer = 42;\n// note", [ "const", "42", "// note" ] ],
    [ "typescript", "interface Box { value: string; }", [ "interface", "string" ] ],
    [ "css", "display: grid; important", [ "grid", "important" ] ],
    [ "rust", "fn main() { let value = 7; }", [ "fn", "let", "7" ] ],
    [ "bash", "if true; then echo 'ok'; fi # note", [ "if", "then", "'ok'", "# note" ] ],
    [ "html", "<!-- note -->\n<div>text</div>", [ "<!-- note -->", "<div>", "</div>" ] ]
  ];

  vaExample.forEach(([ sLanguage, sSource, vsToken ]) => {
    const eCode = aDom.window.document.createElement( "code" );
    fHighlight( eCode, sSource, sLanguage, 20 );
    expect( eCode.textContent ).toBe( sSource );
    vsToken.forEach(( sToken ) => {
      const bHighlighted = Array.from(
        eCode.querySelectorAll( "span" )
      ).some(( eSpan ) => eSpan.textContent === sToken );
      if( !bHighlighted ){
        throw new Error( `${sLanguage} token not highlighted: ${sToken}` );
      }
    });
    expect( Array.from( eCode.querySelectorAll( ".source-line-anchor" ) )
      .map(( eAnchor ) => eAnchor.dataset.sourceLine )).toEqual(
        sSource.includes( "\n" ) ? [ "20", "21" ] : [ "20" ]
      );
  });

  const eEmpty = aDom.window.document.createElement( "code" );
  fHighlight( eEmpty, "", "javascript", 1 );
  expect( eEmpty.textContent ).toBe( "" );
  expect( eEmpty.querySelectorAll( ".source-line-anchor" )).toHaveLength( 1 );

  const eSelected = aDom.window.document.createElement( "div" );
  fRenderSelectedSnippet( "src/example.js", "const answer = 42;", eSelected );
  expect( eSelected.className ).toBe( "code-snippet" );
  expect( eSelected.querySelector( "code.language-javascript .token-keyword" )
    .textContent ).toBe( "const" );

  const sUnknown = "<script>window.pwned = true</script>";
  const eUnknown = aDom.window.document.createElement( "div" );
  fRenderSelectedSnippet( "data/example.unknown", sUnknown, eUnknown );
  expect( eUnknown.className ).toBe( "source-plain" );
  expect( eUnknown.textContent ).toBe( sUnknown );
  expect( eUnknown.querySelector( "script" ) ).toBeNull();
  aDom.window.close();
});
