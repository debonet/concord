"use strict";

const assert = require( "assert" );
const { JSDOM } = require( "jsdom" );
const { fsTreePage } = require( "../scripts/tree.js" );

// @spec specs/concord-tree-modules.md
// @proves s-k78wur
// @proves s-q509ol
/* {#ut-c8xdj0} */ test( "module tab shows a saved name or its deterministic id", () => {
  const aDom = new JSDOM( fsTreePage({
    vaNode: [],
    vaEdge: [],
    vaModule: [{
      id: "module-named", name: "Saved Name", color: "hsl(0 0% 40%)",
      specification_ids: [], files: [], implementation_groups: []
    }, {
      id: "module-unnamed", name: null, color: "hsl(120 58% 43%)",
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
  assert.strictEqual( eNamed.textContent, "▸Saved Name" );
  assert.strictEqual(
    eNamed.querySelector( ".module-color" ).style.getPropertyValue(
      "--module-color"
    ),
    "hsl(0 0% 40%)"
  );
  const eUnnamed = aDoc.querySelector(
    '.module-button[data-module-id="module-unnamed"]'
  );
  assert.strictEqual( eUnnamed.textContent, "▸module-unnamed" );
  assert.strictEqual(
    eUnnamed.querySelector( ".module-color" ).style.getPropertyValue(
      "--module-color"
    ),
    "hsl(120 58% 43%)"
  );
  aDom.window.close();
});
