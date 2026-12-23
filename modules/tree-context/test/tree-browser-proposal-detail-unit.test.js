"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "const fShowProposal = ( aProposal ) => {" );
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = () => {
  const aDom = new JSDOM( "<!doctype html><html><body><main></main><ul></ul></body></html>" );
  const document = aDom.window.document;
  const eSourceFile = document.querySelector( "main" );
  const eFileTree = document.querySelector( "ul" );
  const vaAppendArtifact = [];
  const vaAppendFile = [];
  let nRenderCount = 0;
  const aContext = {
    module: { exports: null },
    document,
    eSourceFile,
    eFileTree,
    sSelectedProposalId: null,
    sSelectedModuleId: "module-old",
    fe: ( sTag, sText = null, sClass = "" ) => {
      const eElement = document.createElement( sTag );
      if( sText !== null ){ eElement.textContent = sText;}
      if( sClass ){ eElement.className = sClass;}
      return eElement;
    },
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
    fClearNonSourceView: ( sTitle ) => {
      eSourceFile.replaceChildren();
      eSourceFile.dataset.title = sTitle;
    },
    fAppendArtifactLinks: ( eParent, vsId, sType ) => {
      vaAppendArtifact.push([ vsId, sType ]);
      eParent.appendChild( document.createElement( "ul" ) );
    },
    fAppendFileLinks: ( eParent, vsPath ) => {
      vaAppendFile.push( vsPath );
      eParent.appendChild( document.createElement( "ul" ) );
    },
    fRenderFileTree: () => { nRenderCount++; }
  };
  fRunBrowserSnippet( sFunction + "\nmodule.exports = fShowProposal;", aContext );
  return { aDom, aContext, eSourceFile, eFileTree, vaAppendArtifact,
    vaAppendFile, fnRenderCount: () => nRenderCount };
};

// @proves s-sfmfsp
// @proves s-b9q4gi
// @proves s-z172jj
// @proves s-0nmc5q
// @proves s-bsatl8
// @proves s-598404
/* {#ut-vdu22j} */ test( "proposal detail renders split and merge pairs with their affected evidence", () => {
  const a = faHarness();
  const aSplit = {
    id: "split-one", kind: "split", recommendation_kind: "specification-split",
    source_colors: [{ color: "#aa0000" }],
    result_modules: [{
      color: "#00aa00", specification_ids: [ "s-aaaaaa" ],
      source_statement_ids: [ "s-bbbbbb" ], files: [ "src/a.js" ]
    }, {
      color: "#0000aa", specification_ids: [ "s-cccccc" ],
      source_statement_ids: [], files: []
    }],
    affected_specification_ids: [ "s-aaaaaa" ], affected_paths: [ "src/a.js" ]
  };
  const aMerge = {
    id: "merge-one", kind: "merge", recommendation_kind: "module-merge",
    source_colors: [{ color: "#aa0000" }, { color: "#0000aa" }],
    result_modules: [{
      color: "#555555", specification_ids: [ "s-dddddd" ],
      source_statement_ids: [], files: []
    }],
    affected_specification_ids: [ "s-dddddd" ], affected_paths: []
  };
  const aFileSplit = {
    id: "file-split-one", kind: "file-split",
    recommendation_kind: "specification-file-split",
    result_modules: [{
      module_id: "module-core", module_name: "Core Module", color: "#aa0000",
      specification_ids: [ "s-eeeeee" ],
      test_unit_ids: [ "#ut-abcdef" ],
      cross_module_test_unit_ids: [ "#it-ghijkl" ],
      files: [ "specs/core.md" ]
    }, {
      files: [ "specs/unassigned.md" ]
    }],
    affected_specification_ids: [ "s-eeeeee" ],
    affected_paths: [ "specs/core.md", "specs/unassigned.md" ]
  };
  const aModelProposal = {
    id: "model-proposal-one", kind: "split", recommendation_kind: "model-proposal",
    validation_status: "valid", disposition: "open",
    manual_split_requirements: [{ source_path: "src/mixed.js",
      target_path: "src/core.js", module_id: "module-core",
      artifact_ids: [ "#im-12345678" ] }],
    result_modules: [{ module_id: "module-core", module_name: "Core Module",
      specification_ids: [ "s-eeeeee" ], files: [ "src/core.js" ] }],
    affected_specification_ids: [ "s-eeeeee" ], affected_paths: [ "src/mixed.js" ]
  };
  try{
    a.aContext.module.exports( aSplit );
    expect( a.aContext.sSelectedProposalId ).toBe( "split-one" );
    expect( a.aContext.sSelectedModuleId ).toBeNull();
    expect( a.eSourceFile.dataset.title ).toBe( "Suggested change · split-one" );
    expect( a.eSourceFile.textContent ).toContain( "Proposed module membership" );
    expect( a.eSourceFile.textContent ).toContain( "Recommendation evidence" );
    const vaSplitPair = a.eSourceFile.querySelectorAll(
      ".module-pair-card .module-color-pair"
    );
    expect( vaSplitPair ).toHaveLength( 2 );
    expect( Array.from( vaSplitPair, ( ePair ) => Array.from(
      ePair.children, ( eColor ) => eColor.style.getPropertyValue( "--module-color" )
    ))).toEqual([
      [ "#aa0000", "#00aa00" ], [ "#aa0000", "#0000aa" ]
    ]);
    expect( a.vaAppendArtifact ).toContainEqual([ [ "s-aaaaaa" ], "s" ]);
    expect( a.vaAppendArtifact ).toContainEqual([ [ "s-bbbbbb" ], "s" ]);
    expect( a.vaAppendFile ).toContainEqual([ "src/a.js" ]);
    expect( a.fnRenderCount()).toBe( 1 );

    a.aContext.module.exports( aMerge );
    const eMergePair = a.eSourceFile.querySelector(
      ".module-pair-card .module-color-pair"
    );
    expect( Array.from( eMergePair.children, ( eColor ) => (
      eColor.style.getPropertyValue( "--module-color" )
    ))).toEqual([ "#aa0000", "#0000aa" ]);
    expect( a.fnRenderCount()).toBe( 2 );

    a.aContext.module.exports( aFileSplit );
    expect( a.eSourceFile.textContent )
      .toContain( "Proposed file organization · current module membership is unchanged" );
    expect( a.eSourceFile.textContent ).toContain( "specification-file-split" );
    expect( a.eSourceFile.textContent ).toContain( "Core Module" );
    expect( a.eSourceFile.textContent ).toContain( "Unassigned" );
    expect( a.eSourceFile.textContent ).not.toContain( "Proposed module membership" );
    const vaFileSplitPair = a.eSourceFile.querySelectorAll(
      ".module-pair-card .module-color-pair"
    );
    expect( Array.from( vaFileSplitPair, ( ePair ) => Array.from(
      ePair.children, ( eColor ) => eColor.style.getPropertyValue( "--module-color" )
    ))).toEqual([ [ "#aa0000" ], [ "#64748b" ] ]);
    expect( a.vaAppendArtifact ).toContainEqual([ [ "s-eeeeee" ], "s" ]);
    expect( a.vaAppendArtifact ).toContainEqual([ [ "ut-abcdef" ], "tu" ]);
    expect( a.vaAppendArtifact ).toContainEqual([ [ "it-ghijkl" ], "tu" ]);
    expect( a.eSourceFile.textContent ).toContain(
      "Cross-module test units require human restructuring before this file can be pure."
    );
    expect( a.vaAppendFile ).toContainEqual([ "specs/core.md" ]);
    expect( a.vaAppendFile ).toContainEqual([ "specs/unassigned.md" ]);
    expect( a.fnRenderCount()).toBe( 3 );

    a.aContext.module.exports( aModelProposal );
    expect( a.eSourceFile.textContent ).toContain( "Proposal validation: valid" );
    expect( a.eSourceFile.textContent ).toContain( "Review disposition: open" );
    expect( a.eSourceFile.textContent ).toContain( "Manual file-split work" );
    expect( a.eSourceFile.textContent ).toContain(
      "src/mixed.js · → src/core.js · module-core · #im-12345678"
    );
    expect( a.fnRenderCount()).toBe( 4 );
  } finally{
    a.aDom.window.close();
  }
});
