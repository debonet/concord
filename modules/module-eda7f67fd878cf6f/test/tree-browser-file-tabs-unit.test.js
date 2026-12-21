"use strict";

const assert = require( "assert" );
const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

// @proves s-1xji25
// @proves s-492yro
/* {#ut-hjp1a4} */ test( "artifact tabs respond to click and arrow-key navigation", () => {
  const { aDom, fClose } = fRunBrowserScript({
    vaNode: [], vaEdge: [], vaModule: [], vsUnassignedSpec: [],
    vaModuleProposal: [], bHasModuleReport: false,
    sModuleReportStatus: "", vaSource: []
  });
  try{
    const aDoc = aDom.window.document;
    const eTabs = aDoc.querySelector( "#file-tabs" );
    const eSpecs = eTabs.querySelector( '[data-kind="s"]' );
    const eMotives = eTabs.querySelector( '[data-kind="m"]' );
    assert.ok( eTabs );
    assert.ok( eSpecs );
    assert.ok( eMotives );

    eSpecs.click();
    assert.strictEqual( eSpecs.getAttribute( "aria-selected" ), "true" );
    assert.strictEqual( eMotives.getAttribute( "aria-selected" ), "false" );

    eSpecs.focus();
    eSpecs.dispatchEvent( new aDom.window.KeyboardEvent( "keydown", {
      key: "ArrowLeft", bubbles: true
    }));
    assert.strictEqual( eMotives.getAttribute( "aria-selected" ), "true" );
    assert.strictEqual( eSpecs.getAttribute( "aria-selected" ), "false" );

    // Events that do not originate on a tab are ignored. This guards both
    // delegated click handling and keyboard navigation's missing-tab case.
    eTabs.dispatchEvent( new aDom.window.MouseEvent( "click", {
      bubbles: true
    }));
    eTabs.dispatchEvent( new aDom.window.KeyboardEvent( "keydown", {
      key: "ArrowRight", bubbles: true
    }));
    eTabs.dispatchEvent( new aDom.window.KeyboardEvent( "keydown", {
      key: "Enter", bubbles: true
    }));
    assert.strictEqual( eMotives.getAttribute( "aria-selected" ), "true" );
    assert.strictEqual( eSpecs.getAttribute( "aria-selected" ), "false" );
  }
  finally{ fClose(); }
});
