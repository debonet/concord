// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree-modules.md
"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nPredicateStart = sBrowserScript.indexOf( "const fbSameCurrentSpec =" );
const nPredicateEnd = sBrowserScript.indexOf( ";", nPredicateStart ) + 1;
const sPredicate = sBrowserScript.slice( nPredicateStart, nPredicateEnd );
const nStart = sBrowserScript.indexOf( "function fSelectNode(" );
const nEnd = sBrowserScript.indexOf( "\n}", nStart ) + 2;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const fSelectNodeFor = () => {
  const aContext = {
    module: { exports: null },
    sActiveTab: "suggested",
    sPreferredSpecTab: "modules",
    sSelected: "s:current",
    maNode: new Map([[ "s:current", {
      sType: "s", sPath: "specs/current.md"
    } ]]),
    maSource: new Proxy({}, {
      get(){ throw new Error( "current selection must return before source lookup" ); }
    })
  };
  fRunBrowserSnippet( sPredicate + "\n" + sFunction
    + "\nmodule.exports = fSelectNode;", aContext );
  return aContext.module.exports;
};

// @proves s-hb9lk5
/* {#ut-jcgs6r} */ test( "selecting the current spec returns before changing the view or history", () => {
  const fSelectNode = fSelectNodeFor();

  expect( fSelectNode( "s:current" )).toBeUndefined();

  const fSelectFile = jest.fn();
  const aContext = {
    module: { exports: null },
    sActiveTab: "modules", sPreferredSpecTab: "modules", sSelected: null,
    maNode: new Map([[ "s:orphan", { sType: "s", sPath: "specs/missing.md" } ]]),
    maSource: new Map(), fSelectFile
  };
  fRunBrowserSnippet( sPredicate + "\n" + sFunction
    + "\nmodule.exports = fSelectNode;", aContext );
  expect( aContext.module.exports( "s:unknown" )).toBeUndefined();
  expect( aContext.module.exports( "s:orphan" )).toBeUndefined();
  expect( fSelectFile ).not.toHaveBeenCalled();
});

// @proves s-vt65jd
/* {#ut-4byn37} */ test( "selecting a source-backed node without a matching tag opens its file with a breadcrumb", () => {
  const fSelectFile = jest.fn();
  const aContext = {
    module: { exports: null },
    sActiveTab: "modules", sPreferredSpecTab: "modules", sSelected: null,
    vaBreadcrumb: [],
    maNode: new Map([[ "s:unindexed", {
      sType: "s", sSourcePath: "specs/source.md"
    } ]]),
    maSource: new Map([[ "specs/source.md", { vaTag: [] } ]]),
    fSelectFile
  };
  fRunBrowserSnippet( sPredicate + "\n" + sFunction
    + "\nmodule.exports = fSelectNode;", aContext );

  aContext.module.exports( "s:unindexed", { bFromTree: true } );

  expect( fSelectFile ).toHaveBeenCalledWith( "specs/source.md", expect.objectContaining({
    sNodeId: "s:unindexed",
    vaBreadcrumb: [ "s:unindexed" ]
  }));
});
