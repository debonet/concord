"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "function fAppendInlineMarkdown( eParent, sText ){" );
const nEnd = sBrowserScript.indexOf( "\nfunction fAppendHighlightedCode(", nStart );
const sFunctions = sBrowserScript.slice( nStart, nEnd );

const fMarkdownRenderer = ( document ) => {
  const aContext = {
    module: { exports: null },
    document,
    fe: ( sTag, sText, sClass ) => {
      const eElement = document.createElement( sTag );
      if( sText !== null ){ eElement.textContent = sText;}
      if( sClass ){ eElement.className = sClass;}
      return eElement;
    }
  };
  vm.runInNewContext(
    sFunctions + "\nmodule.exports = fRenderMarkdownSnippet;", aContext
  );
  return aContext.module.exports;
};

// @proves s-87u29g
// @proves s-e0cgqs
/* {#ut-3adrff} */ test( "list continuations stay in their item and tags render as separate blocks", () => {
  const aDom = new JSDOM( "<!doctype html><html><body></body></html>" );
  const eContainer = aDom.window.document.createElement( "div" );
  fMarkdownRenderer( aDom.window.document )(
    eContainer,
    "* First item\n  continuation stays here.\n"
      + "ZZCONCORDTAG1ZZ\nZZCONCORDTAG2ZZ"
  );

  expect( eContainer.children ).toHaveLength( 3 );
  expect( eContainer.children[ 0 ].tagName ).toBe( "UL" );
  expect( eContainer.querySelector( "li" ).textContent )
    .toBe( "First item continuation stays here." );
  expect( eContainer.querySelectorAll( "p" ) ).toHaveLength( 2 );
  expect( Array.from( eContainer.querySelectorAll( "p" )).map(( eParagraph ) => (
    eParagraph.textContent
  ))).toEqual([ "ZZCONCORDTAG1ZZ", "ZZCONCORDTAG2ZZ" ]);
  aDom.window.close();
});

// @proves s-pibra6
/* {#ut-d9kjo3} */ test( "selected Markdown is formatted without interpreting raw HTML", () => {
  const aDom = new JSDOM( "<!doctype html><html><body></body></html>" );
  const eContainer = aDom.window.document.createElement( "div" );
  fMarkdownRenderer( aDom.window.document )(
    eContainer,
    "# Rendered **title**\n\n<script>window.pwned=true</script>"
  );

  expect( eContainer.className ).toBe( "markdown-snippet" );
  expect( eContainer.querySelector( "h1 strong" ).textContent ).toBe( "title" );
  expect( eContainer.querySelector( "script" ) ).toBeNull();
  expect( eContainer.textContent ).toContain( "<script>window.pwned=true</script>" );
  aDom.window.close();
});
