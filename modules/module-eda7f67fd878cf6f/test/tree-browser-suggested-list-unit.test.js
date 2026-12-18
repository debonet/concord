"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf(
  "const fRenderFileTree = ( aMotion = null ) => {"
);
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = ( sSelectedProposalId ) => {
  const aDom = new JSDOM( "<div id='tabs'></div><ul id='tree'></ul>" );
  const document = aDom.window.document;
  const eLeftPane = document.createElement( "div" );
  const eFileTree = document.querySelector( "#tree" );
  const eFileTabs = document.querySelector( "#tabs" );
  const vaModuleProposal = [{
    id: "split-current", kind: "split", recommendation_kind: "specification-split",
    source_module_ids: [ "module-red" ],
    source_colors: [{ color: "#aa0000" }],
    result_modules: [{
      color: "#00aa00", specification_ids: [ "s-aaaaaa" ],
      source_statement_ids: [ "s-bbbbbb" ], files: []
    }, {
      color: "#0000aa", specification_ids: [ "s-cccccc" ],
      source_statement_ids: [], files: []
    }]
  }, {
    id: "merge-current", kind: "merge", recommendation_kind: "module-merge",
    source_module_ids: [ "module-red", "module-blue" ],
    source_colors: [{ color: "#aa0000" }, { color: "#0000aa" }],
    result_modules: [{
      color: "#555555", specification_ids: [ "s-dddddd" ],
      source_statement_ids: [], files: []
    }]
  }, {
    id: "model-current", kind: "split", recommendation_kind: "model-proposal",
    source_module_ids: [ "module-red" ],
    source_colors: [{ color: "#aa0000" }],
    result_modules: [{ color: "#00aa00", specification_ids: [ "s-eeeeee" ], files: [] }]
  }];
  const aContext = {
    module: { exports: null },
    Array,
    String,
    document,
    eLeftPane,
    eFileTree,
    eFileTabs,
    sActiveTab: "suggested",
    sCurrentPath: null,
    sSelectedTagKey: null,
    sSelectedNavigationGroupKey: null,
    sSelected: null,
    sSelectedModuleId: null,
    sSelectedProposalId,
    sExpandedModuleId: null,
    asExpandedFile: new Set(),
    aExpandedFileView: null,
    aGraph: {
      vaSource: [],
      vaModule: [
        { id: "module-red", name: "Red Module", color: "#aa0000" },
        { id: "module-blue", name: "Blue Module", color: "#0000aa" }
      ],
      vaModuleProposal,
      vsUnassignedSpec: []
    },
    maNode: new Map(),
    fsTreeTagDisplay: ( aTag ) => aTag.sToken,
    fsTagKey: ( sSourcePath, aTag ) => sSourcePath + "#" + aTag.nStart,
    fsTagPreview: () => "",
    fApplyModuleTagColor: () => {},
    fShowProposal: () => { throw new Error( "row rendering must not select" ); },
    fModuleName: ( aModule ) => aModule.name || aModule.id,
    fColorPair: ( vsColor, sLabel ) => {
      const ePair = document.createElement( "span" );
      ePair.className = "module-color-pair";
      ePair.setAttribute( "aria-label", sLabel );
      vsColor.forEach(( sColor ) => {
        const eColor = document.createElement( "span" );
        eColor.style.setProperty( "--module-color", sColor );
        ePair.appendChild( eColor );
      });
      return ePair;
    },
    fe: ( sTag, sText = null, sClass = "" ) => {
      const eElement = document.createElement( sTag );
      if( sText !== null ){ eElement.textContent = sText;}
      if( sClass ){ eElement.className = sClass;}
      return eElement;
    }
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fRenderFileTree;", aContext );
  aContext.module.exports();
  return { aDom, eFileTree };
};

// @proves s-wxvbg6
// @proves s-z172jj
// @proves s-0nmc5q
// @proves s-bsatl8
/* {#ut-k4tzg8} */ test( "suggested tree rows render split and merge candidates with membership colors", () => {
  const a = faHarness( "split-current" );
  try{
    const aDoc = a.aDom.window.document;
    expect( a.eFileTree.querySelectorAll( ".proposal-button" )).toHaveLength( 3 );
    expect( a.eFileTree.textContent ).toContain( "Affected modules: Red Module" );
    expect( a.eFileTree.textContent )
      .toContain( "Affected modules: Red Module, Blue Module" );
    expect( a.eFileTree.textContent ).toContain( "Proposed membership" );
    expect( a.eFileTree.textContent ).toContain( "model-proposal · model-current" );
    expect( a.eFileTree.textContent ).toContain( "#s-bbbbbb (split candidate)" );
    const vaPair = a.eFileTree.querySelectorAll( ".module-color-pair" );
    expect( Array.from( vaPair, ( ePair ) => Array.from(
      ePair.children, ( eColor ) => eColor.style.getPropertyValue( "--module-color" )
    ))).toEqual([
      [ "#aa0000", "#00aa00" ], [ "#aa0000", "#0000aa" ],
      [ "#aa0000", "#00aa00" ], [ "#aa0000", "#00aa00" ],
      [ "#aa0000", "#0000aa" ]
    ]);
    expect( aDoc.querySelector( '[data-proposal-id="split-current"]'
    ).getAttribute( "aria-current" )).toBe( "true" );
  } finally{
    a.aDom.window.close();
  }
});
