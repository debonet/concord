"use strict";

const assert = require( "assert" );
const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

// @proves s-xqmdu3
// @proves s-18beuw
// @proves s-po5x3x
// @proves s-4x7kpx
/* {#ut-rt1n4r} */ test( "full test source links each proves target to its statement", () => {
  const aData = {
    vaNode: [{ id: "s:s-alpha", sType: "s", sKey: "s-alpha",
      sPath: "spec/alpha.md", sSourcePath: "spec/alpha.md",
      sText: "Requirement", sLabel: "#s-alpha", nLine: 1 }],
    vaEdge: [], vaModule: [], vsUnassignedSpec: [], vaModuleProposal: [],
    bHasModuleReport: true, sModuleReportStatus: "",
    vaSource: [
      { sPath: "spec/alpha.md", sText: "{#s-alpha} Requirement.\n",
        vaKind: [ "s" ], vaNavigationGroup: [], vaTag: [{
          sNodeId: "s:s-alpha", sToken: "{#s-alpha}", nStart: 0, nEnd: 10,
          nSnippetStart: 0, nSnippetEnd: 22,
          sSnippetText: "{#s-alpha} Requirement."
        }] },
      { sPath: "test/alpha.test.js",
        sText: "// @proves s-alpha\ntest( 'alpha', () => {} );\n",
        vaKind: [ "t" ], vaNavigationGroup: [], vaTag: [] }
    ]
  };
  const { aDom, fClose } = fRunBrowserScript( aData );
  const aDoc = aDom.window.document;
  try{
    aDoc.querySelector( "#tab-t" ).click();
    aDoc.querySelector(
      '.file-button[data-file-path="test/alpha.test.js"]'
    ).click();
    const eProof = aDoc.querySelector(
      '#source-file a[href="#node=s%3As-alpha"]'
    );
    assert.ok( eProof, "the @proves target is a navigable tag link" );
    assert.match( aDoc.querySelector( "#source-file" ).textContent,
      /@proves s-alpha/ );
    eProof.click();
    assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
      "#s-alpha" );
  }
  finally{ fClose(); }
});
