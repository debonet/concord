"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fRunBrowserScript } = require( "./tree-browser-runner.js" );
const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nHistoryStart = sBrowserScript.indexOf( "const fSetHistory = ( aState, aOptions ) => {" );
const nHistoryEnd = sBrowserScript.indexOf( "\n};", nHistoryStart ) + 3;
const sSetHistory = sBrowserScript.slice( nHistoryStart, nHistoryEnd );

// @proves s-vg8mup
/* {#ut-3wxggd} */ test( "selecting a graph tag stores restorable state in browser history", () => {
  const { aDom, fClose } = fRunBrowserScript({
    vaNode: [{ id: "s:s-one", sType: "s", sKey: "s-one",
      sPath: "specs/tree.md", sText: "Requirement.", nLine: 2 }],
    vaEdge: [], vaModule: [{ id: "module-one", name: "Tree",
      color: "#347f91", specification_ids: [ "s-one" ], files: [],
      implementation_groups: [] }],
    vsUnassignedSpec: [], vaModuleProposal: [], bHasModuleReport: true,
    sModuleReportStatus: "", vaSource: [{ sPath: "specs/tree.md",
      sText: "# Tree\n{#s-one} Requirement.\n", vaKind: [ "s" ],
      vaNavigationGroup: [], vaTag: [{ sNodeId: "s:s-one", nStart: 7,
        nEnd: 15, nSnippetStart: 7, nSnippetEnd: 29, sToken: "{#s-one}",
        sSnippetText: "{#s-one} Requirement." }] }]
  });
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( ".module-button" ).click();
    aDoc.querySelector( ".module-artifact-category[data-module-kind='s'] summary" ).click();
    aDoc.querySelector( ".module-category-list button" ).click();
    assert.strictEqual( aDom.window.history.state.sNodeId, "s:s-one" );
    assert.strictEqual( aDom.window.history.state.sPath, "specs/tree.md" );
    assert.strictEqual( aDom.window.history.state.vaBreadcrumb[ 0 ], "s:s-one" );

    aDoc.querySelector( "#tab-s" ).click();
    const eFile = aDoc.querySelector(
      '.file-button[data-file-path="specs/tree.md"]'
    );
    eFile.click();
    const nHistoryLength = aDom.window.history.length;
    eFile.click();
    assert.strictEqual( aDom.window.history.length, nHistoryLength,
      "selecting the same file state does not add a duplicate history entry" );
  }
  finally{ fClose(); }
});

// @proves s-vg8mup
/* {#ut-6h4kpa} */ test( "history state ignores restoration and pushes distinct selections", () => {
  expect( nHistoryStart ).toBeGreaterThanOrEqual( 0 );
  const vaCalls = [];
  const aContext = {
    module: { exports: null },
    window: { history: {
      state: null,
      pushState: ( ...vaArgs ) => vaCalls.push([ "push", ...vaArgs ])
    }}
  };
  fRunBrowserSnippet( sSetHistory, aContext, "module.exports = fSetHistory;" );
  const fSetHistory = aContext.module.exports;
  const aState = { sPath: "specs/a file.md", sTab: "s", nAnchorLine: 12,
    vaBreadcrumb: [ "#m-one", "#s-one" ] };

  fSetHistory( aState, { bFromHistory: true, bPushHistory: true } );
  expect( vaCalls ).toHaveLength( 0 );

  aContext.window.history.state = { ...aState };
  fSetHistory( { ...aState }, { bPushHistory: true } );
  expect( vaCalls ).toHaveLength( 0 );
  fSetHistory( { ...aState, vaBreadcrumb: [ "#s-one" ] }, { bPushHistory: true } );
  expect( vaCalls[ 0 ]).toEqual([ "push",
    { ...aState, vaBreadcrumb: [ "#s-one" ] }, "",
    "#file=specs%2Fa%20file.md&line=12" ]);
});
