"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "const fScrollToSourceLine = ( aSource, nAnchorLine ) => {" );
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = () => {
  const vaScroll = [];
  const vaSelector = [];
  const vaHeading = [ { dataset: {} }, { dataset: {} } ];
  const eTarget = { sName: "anchor" };
  const eSourceFile = {
    querySelectorAll: ( sSelector ) => {
      vaSelector.push([ "all", sSelector ]);
      return vaHeading;
    },
    querySelector: ( sSelector ) => {
      vaSelector.push([ "one", sSelector ]);
      return sSelector === '[data-source-line="24"]' ? eTarget : null;
    }
  };
  const eSourceView = { sName: "source-view" };
  const aContext = {
    module: { exports: null },
    eSourceFile,
    eSourceView,
    fScrollElementToThird: ( ePane, eElement ) => vaScroll.push([ ePane, eElement ])
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fScrollToSourceLine;", aContext );
  return { fScrollToSourceLine: aContext.module.exports, vaHeading, vaScroll,
    vaSelector, eSourceView, eTarget };
};

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @proves s-mj7kdq
// @proves s-y7h3u2
/* {#ut-gq0ehg} */ test( "maps Markdown heading lines before scrolling to the selected source line", () => {
  const { fScrollToSourceLine, vaHeading, vaScroll, vaSelector,
    eSourceView, eTarget } = faHarness();

  fScrollToSourceLine({
    sPath: "specs/tree.md",
    vaNavigationGroup: [
      { sType: "heading", nStartLine: 12 },
      { sType: "function", nStartLine: 18 },
      { sType: "heading", nStartLine: 24 }
    ]
  }, 24 );

  expect( vaHeading.map(( eHeading ) => eHeading.dataset.sourceLine )).toEqual([
    12, 24
  ]);
  expect( vaSelector ).toEqual([
    [ "all", "h1,h2,h3,h4,h5,h6" ],
    [ "all", "h1,h2,h3,h4,h5,h6" ],
    [ "one", '[data-source-line="24"]' ]
  ]);
  expect( vaScroll ).toEqual([[ eSourceView, eTarget ]]);
});

// @proves s-mj7kdq
/* {#ut-di23qu} */ test( "scrolls non-Markdown source without assigning heading lines", () => {
  const { fScrollToSourceLine, vaHeading, vaScroll, vaSelector,
    eSourceView, eTarget } = faHarness();

  fScrollToSourceLine({
    sPath: "src/tree.js",
    vaNavigationGroup: [{ sType: "function", nStartLine: 24 }]
  }, 24 );

  expect( vaHeading.map(( eHeading ) => eHeading.dataset.sourceLine )).toEqual([
    undefined, undefined
  ]);
  expect( vaSelector ).toEqual([[ "one", '[data-source-line="24"]' ]]);
  expect( vaScroll ).toEqual([[ eSourceView, eTarget ]]);
});
