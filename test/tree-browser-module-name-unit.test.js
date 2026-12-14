"use strict";

const assert = require( "assert" );
const { JSDOM } = require( "jsdom" );
const { fsTreePage } = require( "../scripts/tree.js" );

// @spec specs/concord-tree-modules.md
// @proves s-k78wur
// @proves s-f1d799
/* {#ut-c8xdj0} */ test( "module tab displays a saved module name", () => {
  const aDom = new JSDOM( fsTreePage({
    vaNode: [],
    vaEdge: [],
    vaModule: [{
      id: "module-named", name: "Saved Name", color: "hsl(0 0% 40%)",
      specification_ids: [], files: [], implementation_groups: []
    }],
    vsUnassignedSpec: [],
    vaModuleProposal: [],
    bHasModuleReport: true,
    sModuleReportStatus: "",
    vaSource: []
  }), { runScripts: "dangerously" });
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
  aDom.window.close();
});
