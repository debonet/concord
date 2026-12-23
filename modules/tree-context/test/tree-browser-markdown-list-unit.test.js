"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "function fAppendInlineMarkdown( eParent, sText ){" );
const nEnd = sBrowserScript.indexOf( "\nfunction fAppendHighlightedCode(", nStart );
const sFunctions = sBrowserScript.slice( nStart, nEnd );
const nLanguageStart = sBrowserScript.indexOf( "function fLanguageForSnippet(" );
const nLanguageEnd = sBrowserScript.indexOf( "\n}", nLanguageStart ) + 2;
const sLanguageFunction = sBrowserScript.slice( nLanguageStart, nLanguageEnd );
const nHighlightStart = sBrowserScript.indexOf( "function fAppendHighlightedCode(" );
const nHighlightEnd = sBrowserScript.indexOf( "\nfunction fRenderCodeSnippet(", nHighlightStart );
const sHighlightFunction = sBrowserScript.slice( nHighlightStart, nHighlightEnd );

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
  fRunBrowserSnippet(
    [ sLanguageFunction, sFunctions, sHighlightFunction ], aContext,
    "module.exports = fRenderMarkdownSnippet;"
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

  const eRich = aDom.window.document.createElement( "div" );
  fMarkdownRenderer( aDom.window.document )(
    eRich,
    "<span>plain</span> **bold** __strong__ `code` *em* _em_\n"
      + "[safe](https://example.test) [insecure](http://example.test/path) "
      + "[mail](mailto:help@example.test) [anchor](#details) "
      + "[relative](docs/page.md) [unsafe](javascript:alert(1))\n\n"
      + "~~~js extra\nconst value = 1;\n~~~~\n"
      + "```unknown\nplain code\n````\n"
      + "> first quote\n> **second quote**\n\n"
      + "1. ordered\n2. second\n\n"
      + "ordinary paragraph\ncontinued paragraph\n\n"
      + "~~~\nunclosed fence text"
  );
  expect( eRich.querySelectorAll( "blockquote p" ) ).toHaveLength( 2 );
  expect( eRich.querySelectorAll( "ol > li" ) ).toHaveLength( 2 );
  expect( Array.from( eRich.querySelectorAll( "ol > li" ), ( e ) => e.textContent ) )
    .toEqual([ "ordered", "second" ]);
  expect( eRich.querySelector( ".markdown-inline-code" ).tagName ).toBe( "CODE" );
  expect( eRich.querySelector( ".markdown-inline-code" ).textContent ).toBe( "code" );
  expect( eRich.querySelector( "code.language-javascript" ) ).not.toBeNull();
  expect( eRich.querySelector( "pre > code:not([class])" ).textContent ).toBe( "plain code" );
  expect( eRich.querySelector( "pre:last-of-type > code" ).textContent )
    .toBe( "unclosed fence text" );
  expect( Array.from( eRich.children ).filter(( e ) => e.tagName === "P" )
    .map(( e ) => e.textContent ) ).toContain( "ordinary paragraph continued paragraph" );
  expect( Array.from( eRich.querySelectorAll( "a" ), ( e ) => e.href ) )
    .toEqual([
      "https://example.test/", "http://example.test/path",
      "mailto:help@example.test", "about:blank#details"
    ]);
  expect( Array.from( eRich.querySelectorAll( "a[target=_blank]" ), ( e ) => e.rel ) )
    .toEqual([ "noopener noreferrer", "noopener noreferrer" ]);
  expect( eRich.querySelector( "a[href='mailto:help@example.test']" ).target ).toBe( "" );
  expect( eRich.querySelector( "a[href='#details']" ).target ).toBe( "" );
  expect( eRich.querySelector( "a[target=_blank]" ).rel )
    .toBe( "noopener noreferrer" );
  expect( eRich.textContent ).toContain( "[relative](docs/page.md)" );
  expect( eRich.textContent ).toContain( "[unsafe](javascript:alert(1))" );
  expect( eRich.querySelectorAll( "script" ) ).toHaveLength( 0 );
  aDom.window.close();
});
