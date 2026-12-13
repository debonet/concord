"use strict";

const { JSDOM } = require( "jsdom" );
const { fsTreePage } = require( "../scripts/tree.js" );

const fTreeData = () => {
  const sSpecPath = "specs/tree-preview.md";
  const sCodePath = "src/tree-preview.js";
  const vaSpecId = [ "s-aaaaaa", "s-bbbbbb", "s-cccccc" ];
  const vaNode = vaSpecId.map(( sId, nIndex ) => ({
    id: "s:" + sId,
    sType: "s",
    sKey: sId,
    sPath: sSpecPath,
    sSourcePath: sSpecPath,
    nLine: nIndex + 1,
    sText: "Specification " + ( nIndex + 1 ),
    sLabel: "#" + sId,
    vaUnit: [],
    vaLocation: []
  }));
  const sSpecText = vaSpecId.map(( sId, nIndex ) => (
    "{#" + sId + "} Specification " + ( nIndex + 1 )
  )).join( "\n" ) + "\n";
  const vaTag = vaSpecId.map(( sId, nIndex ) => {
    const sToken = "{#" + sId + "}";
    const nStart = sSpecText.indexOf( sToken );
    const nSnippetStart = sSpecText.indexOf( "\n", nStart ) + 1;
    const nSnippetEnd = sSpecText.indexOf( "\n", nSnippetStart ) + 1;
    return {
      sNodeId: "s:" + sId,
      sToken,
      nStart,
      nEnd: nStart + sToken.length,
      nSnippetStart,
      nSnippetEnd,
      sSnippetText: "Specification " + ( nIndex + 1 )
    };
  });
  const aReport = {
    id: "report-current",
    modules: [],
    recommendations: [{
      id: "split-current",
      kind: "split",
      recommendation_kind: "specification-split",
      source_module_ids: [ "module-red" ],
      source_colors: [{ id: "module-red", color: "#aa0000" }],
      result_modules: [{
        id: "split-a", color: "#00aa00",
        specification_ids: [ "s-aaaaaa" ],
        source_statement_ids: [ "s-bbbbbb" ],
        files: [ sCodePath ]
      }, {
        id: "split-b", color: "#0000aa",
        specification_ids: [ "s-cccccc" ],
        source_statement_ids: [],
        files: []
      }],
      affected_specification_ids: [ "s-aaaaaa", "s-bbbbbb" ],
      affected_paths: [ sCodePath ]
    }, {
      id: "merge-current",
      kind: "merge",
      recommendation_kind: "module-merge",
      source_module_ids: [ "module-red", "module-blue" ],
      source_colors: [
        { id: "module-red", color: "#aa0000" },
        { id: "module-blue", color: "#0000aa" }
      ],
      result_modules: [{
        id: "merge-ab", color: "#555555",
        specification_ids: [ "s-aaaaaa", "s-cccccc" ],
        source_statement_ids: [],
        files: [ sCodePath ]
      }],
      affected_specification_ids: [ "s-aaaaaa", "s-cccccc" ],
      affected_paths: [ sCodePath ]
    }]
  };
  return {
    vaNode,
    vaEdge: [],
    vaModule: [
      { id: "module-red", name: "Red Module", color: "#aa0000",
        specification_ids: [], files: [], implementation_groups: [] },
      { id: "module-blue", name: "Blue Module", color: "#0000aa",
        specification_ids: [], files: [], implementation_groups: [] }
    ],
    vsUnassignedSpec: [],
    vaModuleProposal: aReport.recommendations,
    bHasModuleReport: true,
    vaSource: [{
      sPath: sSpecPath,
      sText: sSpecText,
      vaKind: [ "s" ],
      vaTag
    }, {
      sPath: sCodePath,
      sText: "export const proposed = true;\n",
      vaKind: [ "c" ],
      vaTag: []
    }]
  };
};

const fOpenSuggestedView = () => {
  const aDom = new JSDOM( fsTreePage( fTreeData()), {
    runScripts: "dangerously",
    beforeParse( aWindow ){
      aWindow.matchMedia = () => ({ matches: true });
    }
  });
  aDom.window.document.querySelector( "#tab-suggested" ).click();
  return aDom;
};

// @proves s-sfmfsp
// @proves s-uohuko
// @proves s-b9q4gi
// @proves s-z172jj
// @proves s-0nmc5q
// @proves s-bsatl8
// @proves s-nhjd7w
/* {#it-pzhq5j} */ test( "selected proposals show split and merge evidence without applying it", () => {
  const aDom = fOpenSuggestedView();
  try{
    const aDoc = aDom.window.document;
    const vaProposal = aDoc.querySelectorAll( ".proposal-button" );
    expect( vaProposal ).toHaveLength( 2 );
    expect( vaProposal[ 0 ].textContent ).toContain( "specification-split" );
    expect( vaProposal[ 0 ].parentElement.textContent ).toContain( "2 proposed modules" );
    expect( vaProposal[ 0 ].parentElement.textContent )
      .toContain( "Affected modules: Red Module" );
    expect( vaProposal[ 1 ].parentElement.textContent )
      .toContain( "Affected modules: Red Module, Blue Module" );

    vaProposal[ 0 ].click();
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( "Recommendation evidence" );
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( "Proposed module membership" );
    const vaSplitPairs = aDoc.querySelectorAll(
      "#source-file .module-pair-card .module-color-pair"
    );
    expect( vaSplitPairs ).toHaveLength( 2 );
    const vaSplitColors = Array.from( vaSplitPairs, ( ePair ) => (
      Array.from( ePair.children, ( eColor ) => (
        eColor.style.getPropertyValue( "--module-color" )
      ))
    ));
    expect( vaSplitColors ).toEqual([
      [ "#aa0000", "#00aa00" ], [ "#aa0000", "#0000aa" ]
    ]);
    expect( aDoc.querySelector( "#file-tree" ).textContent )
      .toContain( "Proposed membership" );

    aDoc.querySelectorAll( ".proposal-button" )[ 1 ].click();
    const eMergePair = aDoc.querySelector(
      "#source-file .module-pair-card .module-color-pair"
    );
    expect( Array.from( eMergePair.children, ( eColor ) => (
      eColor.style.getPropertyValue( "--module-color" )
    ))).toEqual([ "#aa0000", "#0000aa" ]);

    const eSpecLink = aDoc.querySelector(
      "#source-file .module-pair-card .module-detail-list button"
    );
    expect( eSpecLink.textContent ).toBe( "#s-aaaaaa" );
    eSpecLink.click();
    expect( aDoc.querySelector( "#source-title" ).textContent ).toBe( "#s-aaaaaa" );

    aDoc.querySelector( "#tab-suggested" ).click();
    aDoc.querySelector( ".proposal-button" ).click();
    const eFileLink = Array.from(
      aDoc.querySelectorAll( "#source-file .module-detail-list button" )
    ).find(( eButton ) => eButton.textContent === "src/tree-preview.js" );
    expect( eFileLink ).toBeTruthy();
    eFileLink.click();
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "src/tree-preview.js" );
    expect( aDoc.querySelector( "#tab-c" ).getAttribute( "aria-selected" ))
      .toBe( "true" );
  } finally{
    aDom.window.close();
  }
});

// @proves s-uohuko
// @proves s-z172jj
// @proves s-0nmc5q
// @proves s-bsatl8
// @proves s-nhjd7w
/* {#it-htp6x4} */ test( "suggested tree rows show recommendation kinds, paired membership, and links", () => {
  const aDom = fOpenSuggestedView();
  try{
    const aDoc = aDom.window.document;
    const eSplit = aDoc.querySelector( '[data-proposal-id="split-current"]' );
    const eMerge = aDoc.querySelector( '[data-proposal-id="merge-current"]' );
    expect( eSplit.textContent ).toContain( "specification-split" );
    expect( eSplit.parentElement.textContent ).toContain( "2 proposed modules" );
    expect( eMerge.textContent ).toContain( "module-merge" );
    expect( eMerge.parentElement.textContent ).toContain( "1 proposed modules" );
    expect( eSplit.querySelector( ".module-color-pair" ).children )
      .toHaveLength( 2 );

    eSplit.click();
    const vaResult = aDoc.querySelectorAll(
      "#file-tree .proposal-entry:last-child .module-color-pair"
    );
    expect( vaResult ).toHaveLength( 2 );
    expect( Array.from( vaResult, ( ePair ) => (
      Array.from( ePair.children, ( eColor ) => (
        eColor.style.getPropertyValue( "--module-color" )
      ))
    ))).toEqual([
      [ "#aa0000", "#00aa00" ], [ "#aa0000", "#0000aa" ]
    ]);
    expect( aDoc.querySelector( "#file-tree" ).textContent )
      .toContain( "Proposed membership" );
    expect( aDoc.querySelector( "#file-tree" ).textContent )
      .toContain( "#s-bbbbbb (split candidate)" );

    aDoc.querySelectorAll( ".proposal-button" )[ 1 ].click();
    const eMergeResult = aDoc.querySelector(
      "#file-tree .proposal-entry:last-child .module-color-pair"
    );
    expect( Array.from( eMergeResult.children, ( eColor ) => (
      eColor.style.getPropertyValue( "--module-color" )
    ))).toEqual([ "#aa0000", "#0000aa" ]);

    aDoc.querySelectorAll( ".proposal-button" )[ 0 ].click();
    const eSpec = Array.from(aDoc.querySelectorAll(
      "#file-tree .proposal-entry:last-child .module-members button"
    )).find(( eButton ) => eButton.textContent === "#s-aaaaaa" );
    expect( eSpec ).toBeTruthy();
    eSpec.click();
    expect( aDoc.querySelector( "#source-title" ).textContent ).toBe( "#s-aaaaaa" );

    aDoc.querySelector( "#tab-suggested" ).click();
    aDoc.querySelector( '[data-proposal-id="split-current"]' ).click();
    const eFile = Array.from(aDoc.querySelectorAll(
      "#file-tree .proposal-entry:last-child .module-members button"
    )).find(( eButton ) => eButton.textContent === "src/tree-preview.js" );
    expect( eFile ).toBeTruthy();
    eFile.click();
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "src/tree-preview.js" );
  } finally{
    aDom.window.close();
  }
});
