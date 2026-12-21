"use strict";

const assert = require( "assert" );
const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

// @proves s-wxvbg6
// @proves s-z172jj
// @proves s-0nmc5q
// @proves s-bsatl8
/* {#ut-k4tzg8} */ test( "suggested tree shows module split and merge proposals", () => {
  const { aDom, fClose } = fRunBrowserScript({
    vaNode: [], vaEdge: [], vaModule: [
      { id: "module-red", name: "Red Module", color: "#aa0000",
        specification_ids: [], files: [], implementation_groups: [] },
      { id: "module-blue", name: "Blue Module", color: "#0000aa",
        specification_ids: [], files: [], implementation_groups: [] }
    ],
    vsUnassignedSpec: [],
    vaModuleProposal: [
      { id: "split-current", kind: "split", recommendation_kind: "specification-split",
        source_module_ids: [ "module-red" ],
        source_colors: [{ color: "#aa0000" }],
        result_modules: [{ id: "result-a", name: "A", color: "#00aa00",
          specification_ids: [ "s-aaaaaa" ], source_statement_ids: [ "s-bbbbbb" ], files: [] }] },
      { id: "merge-current", kind: "merge", recommendation_kind: "module-merge",
        source_module_ids: [ "module-red", "module-blue" ],
        source_colors: [{ color: "#aa0000" }, { color: "#0000aa" }],
        result_modules: [{ id: "merged", name: "Merged", color: "#555555",
          specification_ids: [ "s-dddddd" ], source_statement_ids: [], files: [] }] },
      { id: "file-split-current", kind: "file-split",
        recommendation_kind: "file-split", source_module_ids: [ "deleted-module" ],
        result_modules: [{ module_id: "module-files", module_name: "Storage",
          color: "#008800", specification_ids: [ "s-eeeeee" ],
          files: [ "src/storage.js" ], test_unit_ids: [ "#ut-read" ],
          cross_module_test_unit_ids: [ "#it-cross" ] }] }
    ],
    bHasModuleReport: true, sModuleReportStatus: "", vaSource: []
  });
  try{
    const eTabs = aDom.window.document.querySelector( "#file-tabs" );
    eTabs.querySelector( '[data-kind="suggested"]' ).click();
    const eTree = aDom.window.document.querySelector( "#file-tree" );
    assert.strictEqual( eTree.querySelectorAll( ".proposal-button" ).length, 3 );
    assert.match( eTree.textContent, /Affected modules: Red Module/ );
    assert.match( eTree.textContent, /Affected modules: Red Module, Blue Module/ );
    assert.match( eTree.textContent, /Affected modules: deleted-module/ );
    assert.match( eTree.textContent, /1 file partitions/ );
    eTree.querySelector( '[data-proposal-id="split-current"]' ).click();
    assert.match( eTree.textContent, /Proposed membership/ );
  }
  finally{ fClose(); }

  const { aDom: aEmptyDom, fClose: fCloseEmpty } = fRunBrowserScript({
    vaNode: [], vaEdge: [], vaModule: [], vsUnassignedSpec: [],
    vaModuleProposal: [], bHasModuleReport: true, sModuleReportStatus: "",
    vaSource: []
  });
  try{
    const eSuggestedTab = aEmptyDom.window.document.querySelector(
      '[data-kind="suggested"]'
    );
    eSuggestedTab.focus();
    eSuggestedTab.click();
    assert.strictEqual( aEmptyDom.window.document.activeElement, eSuggestedTab );
    assert.match( aEmptyDom.window.document.querySelector( "#file-tree" ).textContent,
      /No current module proposals/ );
  }
  finally{ fCloseEmpty(); }
});

// @proves s-wxvbg6
// @proves s-b9q4gi
/* {#ut-50s5tv} */ test( "suggested list handles sparse proposals and keeps the active proposal focused", () => {
  const { aDom, fClose } = fRunBrowserScript({
    vaNode: [], vaEdge: [], vaModule: [
      { id: "module-kept", name: "Kept Module", color: "#123456",
        specification_ids: [], files: [], implementation_groups: [] }
    ],
    vsUnassignedSpec: [],
    vaModuleProposal: [
      { id: "sparse-proposal", kind: "split" },
      { id: "complete-proposal", kind: "merge", recommendation_kind: "module-merge",
        source_module_ids: [ "module-kept" ],
        source_colors: [{ color: "#123456" }],
        result_modules: [{ color: "#654321", specification_ids: [],
          files: [ "tests/proposed.test.js" ], test_unit_ids: [ "#ut-proposed" ] }] }
    ],
    bHasModuleReport: true, sModuleReportStatus: "", vaSource: [{
      sPath: "tests/proposed.test.js",
      sText: "test( 'proposed', () => {} );\n",
      vaKind: [ "t" ], vaTag: [], vaNavigationGroup: []
    }]
  });
  try{
    const eTab = aDom.window.document.querySelector( '[data-kind="suggested"]' );
    eTab.click();
    const eTree = aDom.window.document.querySelector( "#file-tree" );
    assert.strictEqual( eTree.querySelectorAll( ".proposal-button" ).length, 2 );
    assert.match( eTree.textContent, /Affected modules: none/ );
    assert.match( eTree.textContent, /0 proposed modules/ );

    const eBeforeClick = eTree.querySelector( '[data-proposal-id="complete-proposal"]' );
    eBeforeClick.focus();
    eBeforeClick.click();
    const eSelected = eTree.querySelector( '[data-proposal-id="complete-proposal"]' );
    assert.strictEqual( eSelected.getAttribute( "aria-current" ), "true" );
    assert.strictEqual( eTree.querySelector( '[data-proposal-id="sparse-proposal"]' )
      .getAttribute( "aria-current" ), "false" );
    assert.strictEqual( aDom.window.document.activeElement, eSelected );
    assert.match( aDom.window.document.querySelector( "#source-file" ).textContent,
      /module-merge/ );
    assert.match( eTree.textContent, /Proposed membership/ );
    assert.ok( Array.from( eTree.querySelectorAll( "button" )).some(( eButton ) => (
      eButton.textContent === "#ut-proposed"
    )));
    eTree.querySelector( 'button:not([data-proposal-id])' ).click();
    assert.strictEqual( aDom.window.document.querySelector( "#source-title" )
      .textContent, "tests/proposed.test.js" );
    assert.strictEqual( aDom.window.document.querySelector( '[data-kind="t"]' )
      .getAttribute( "aria-selected" ), "true" );
  }
  finally{ fClose(); }
});
