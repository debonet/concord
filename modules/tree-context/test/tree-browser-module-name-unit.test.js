"use strict";

const assert = require( "assert" );
const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

// @spec specs/concord-tree-modules.md
// @proves s-k78wur
// @proves s-f1d799
// @proves s-f4p7w2
/* {#ut-c8xdj0} */ test( "module tab displays a saved module name", () => {
  const { aDom, fClose } = fRunBrowserScript({
    vaNode: [],
    vaEdge: [],
    vaModule: [{
      id: "module-named", name: "Saved Name", color: "hsl(0 0% 40%)",
      specification_ids: [], files: [], implementation_groups: []
    }, {
      id: "module-without-name", color: "#123456",
      specification_ids: [], files: [], implementation_groups: []
    }],
    vsUnassignedSpec: [],
    vaModuleProposal: [],
    bHasModuleReport: true,
    sModuleReportStatus: "Module report is stale.",
    vaSource: []
  });
  try{
    const aDoc = aDom.window.document;

  const eNamed = aDoc.querySelector(
    '.module-button[data-module-id="module-named"]'
  );
  assert.strictEqual( eNamed.textContent, "Saved Name" );
  assert.ok( eNamed.querySelector( ".module-caret" ),
    "the disclosure triangle is drawn separately from the module label" );
  assert.strictEqual(
    eNamed.querySelector( ".module-color" ).style.getPropertyValue(
      "--module-color"
    ),
    "hsl(0 0% 40%)"
  );
  assert.strictEqual( aDoc.querySelector(
    '.module-button[data-module-id="module-without-name"]'
  ).textContent, "module-without-name" );
  assert.strictEqual( aDoc.querySelector( ".module-notice" ).textContent,
    "Module report is stale." );
  } finally{
    fClose();
  }
});

// @proves s-b3b298
// @spec specs/concord-tree-modules.md
/* {#ut-c8xdj1} */ test( "module tab displays private children inside their parent", () => {
  const { aDom, fClose } = fRunBrowserScript({
    vaNode: [], vaEdge: [], vaModule: [{
      id: "module-parent", name: "Parent", color: "#345678",
      specification_ids: [], files: [], implementation_groups: []
    }, {
      id: "module-child", name: "Child", parent_module_id: "module-parent",
      color: "#567890", specification_ids: [], files: [], implementation_groups: []
    }, {
      id: "module-child-alpha", name: "Alpha Child", parent_module_id: "module-parent",
      color: "#789012", specification_ids: [], files: [], implementation_groups: []
    }],
    vsUnassignedSpec: [], vaModuleProposal: [],
    bHasModuleReport: true, sModuleReportStatus: "", vaSource: []
  });
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( '#file-tabs [data-kind="modules"]' ).click();
    const eParent = aDoc.querySelector( '.module-entry[data-module-id="module-parent"]' );
    const eChild = aDoc.querySelector( '.module-entry[data-module-id="module-child"]' );
    assert.ok( eChild );
    assert.ok( eParent.querySelector( ".module-private-children" )?.contains( eChild ));
    assert.ok( eChild.querySelector( ".module-visibility" )?.textContent.includes( "Private child" ));
    assert.deepStrictEqual(
      [ ...eParent.querySelectorAll( ".module-private-children .module-entry" ) ]
        .map(( eEntry ) => eEntry.dataset.moduleId ),
      [ "module-child-alpha", "module-child" ]
    );
  }
  finally{ fClose(); }
});

// @proves s-qz7m34
// @proves s-7vczkx
// @proves s-0adtt0
/* {#ut-otaaea} */ test( "rerendering the module tab restores tab focus without scrolling", () => {
  const vaFocusCall = [];
  const vaModuleButtonTop = [ 40, 55 ];
  const { aDom, fClose } = fRunBrowserScript({
    vaNode: [], vaEdge: [], vaModule: [{
      id: "module-focus", name: "Focus Module", color: "#456789",
      specification_ids: [], files: [], implementation_groups: []
    }],
    vsUnassignedSpec: [], vaModuleProposal: [],
    bHasModuleReport: true, sModuleReportStatus: "", vaSource: []
  }, { fBeforeLoad( aWindow ){
    const fFocus = aWindow.HTMLElement.prototype.focus;
    aWindow.HTMLElement.prototype.focus = function( aOptions ){
      vaFocusCall.push({ eTarget: this, aOptions });
      return fFocus.call( this, aOptions );
    };
    aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
      if( this.matches( ".module-button" )){
        return { top: vaModuleButtonTop.shift() ?? 55 };
      }
      return { top: 0 };
    };
  }});
  try{
    const aDoc = aDom.window.document;
    const eSpecTab = aDoc.querySelector( '#file-tabs [data-kind="s"]' );
    eSpecTab.click();
    const eModuleTab = aDoc.querySelector( '#file-tabs [data-kind="modules"]' );
    eModuleTab.focus();
    vaFocusCall.length = 0;
    eModuleTab.click();
    assert.strictEqual( aDoc.querySelector( ".module-button" ).textContent,
      "Focus Module" );
    assert.strictEqual( aDoc.activeElement, eModuleTab );
    assert.strictEqual( vaFocusCall.length, 1 );
    assert.strictEqual( vaFocusCall[ 0 ].eTarget, eModuleTab );
    assert.strictEqual( vaFocusCall[ 0 ].aOptions.preventScroll, true );

    const eModuleButton = aDoc.querySelector( ".module-button" );
    aDoc.querySelector( "#left-pane" ).scrollTop = 25;
    eModuleButton.focus();
    vaFocusCall.length = 0;
    eModuleButton.click();
    assert.strictEqual( vaFocusCall.length, 1 );
    assert.ok( vaFocusCall[ 0 ].eTarget.matches( ".module-button" ));
    assert.strictEqual( vaFocusCall[ 0 ].eTarget.dataset.moduleId,
      "module-focus" );
    assert.strictEqual( vaFocusCall[ 0 ].aOptions.preventScroll, true );
    assert.strictEqual( aDoc.querySelector( "#left-pane" ).scrollTop, 40 );
  }
  finally{ fClose(); }

});

// @proves s-agwj07
/* {#ut-r8y50w} */ test( "module tab lists unassigned specifications and explains an empty map", () => {
  const aOptions = {
    vaNode: [], vaEdge: [], vaModule: [],
    vsUnassignedSpec: [ "s-unassigned" ],
    vaModuleProposal: [], bHasModuleReport: true,
    sModuleReportStatus: "", vaSource: []
  };
  const { aDom, fClose } = fRunBrowserScript( aOptions );
  try{
    const aDoc = aDom.window.document;
    const eUnassigned = aDoc.querySelector( ".module-entry" );
    assert.strictEqual( eUnassigned.querySelector( "strong" ).textContent,
      "Unassigned specifications" );
    assert.strictEqual( eUnassigned.querySelector( "button" ).textContent,
      "#s-unassigned" );
  }
  finally{ fClose(); }

  const { aDom: aEmptyDom, fClose: fCloseEmpty } = fRunBrowserScript({
    ...aOptions, vsUnassignedSpec: []
  });
  try{
    assert.strictEqual( aEmptyDom.window.document.querySelector( ".empty" )
      .textContent, "No accepted modules." );
  }
  finally{ fCloseEmpty(); }
});
