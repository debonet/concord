"use strict";

const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

// @proves s-zamzro
/* {#ut-iogswj} */ test( "module color follows an exact test-unit identity, not its shared file", () => {
  const aTestPath = "test/shared.test.js";
  const aData = {
    vaNode: [
      { id: "tu:ut-exact", sType: "tu", sKey: "ut-exact",
        sTestKind: "unit", sPath: aTestPath },
      { id: "tu:ut-sibling", sType: "tu", sKey: "ut-sibling",
        sTestKind: "unit", sPath: aTestPath },
      { id: "tu:it-exact", sType: "tu", sKey: "it-exact",
        sTestKind: "integration", sPath: aTestPath },
      { id: "tu:t-legacy", sType: "tu", sKey: "t-legacy",
        sTestKind: "unclassified", sPath: aTestPath },
      { id: "t:" + aTestPath, sType: "t", sKey: aTestPath, sPath: aTestPath }
    ],
    vaEdge: [],
    vaModule: [
      { id: "module-red", name: "Red", color: "#aa0000",
        specification_ids: [], files: [], implementation_groups: [{
          implementation_id: "#im-red", test_unit_ids: [ "#ut-exact" ],
          integration_test_unit_ids: [ "#it-exact" ],
          unclassified_test_unit_ids: [ "#t-legacy" ],
          test_paths: [ aTestPath ]
        }] },
      { id: "module-blue", name: "Blue", color: "#0000aa",
        specification_ids: [], files: [], implementation_groups: [{
          implementation_id: "#im-blue", test_unit_ids: [],
          integration_test_unit_ids: [], unclassified_test_unit_ids: [],
          test_paths: [ aTestPath ]
        }] }
    ],
    vsUnassignedSpec: [], vaModuleProposal: [], bHasModuleReport: true,
    sModuleReportStatus: "",
    vaSource: [{
      sPath: aTestPath,
      sText: "#ut-exact\n#ut-sibling\n#it-exact\n#t-legacy\n",
      vaKind: [ "t" ], vaNavigationGroup: [],
      vaTag: [
        { sToken: "#ut-exact", sNodeId: "tu:ut-exact", nStart: 0,
          sSnippetText: "exact unit" },
        { sToken: "#ut-sibling", sNodeId: "tu:ut-sibling", nStart: 11,
          sSnippetText: "sibling unit" },
        { sToken: "#it-exact", sNodeId: "tu:it-exact", nStart: 23,
          sSnippetText: "exact integration test" },
        { sToken: "#t-legacy", sNodeId: "tu:t-legacy", nStart: 33,
          sSnippetText: "exact unclassified test" }
      ]
    }]
  };
  const a = fRunBrowserScript( aData );
  try{
    const aDoc = a.aDom.window.document;
    aDoc.querySelector( '[role="tab"][data-kind="t"]' ).click();
    aDoc.querySelector( ".file-button" ).click();

    const vaTag = Array.from( aDoc.querySelectorAll( ".tag-button" ));
    const eExact = vaTag.find(( eTag ) => eTag.textContent.startsWith( "#ut-exact" ));
    const eSibling = vaTag.find(( eTag ) => eTag.textContent.startsWith( "#ut-sibling" ));
    const eIntegration = vaTag.find(( eTag ) => eTag.textContent.startsWith( "#it-exact" ));
    const eUnclassified = vaTag.find(( eTag ) => eTag.textContent.startsWith( "#t-legacy" ));
    expect( eExact.style.getPropertyValue( "--module-tag-background" )).toBe( "#aa0000" );
    expect( eExact.classList.contains( "module-tag-chip" )).toBe( true );
    expect( eSibling.style.getPropertyValue( "--module-tag-background" )).toBe( "" );
    expect( eSibling.classList.contains( "module-tag-chip" )).toBe( false );
    expect( eIntegration.style.getPropertyValue( "--module-tag-background" )).toBe( "#aa0000" );
    expect( eUnclassified.style.getPropertyValue( "--module-tag-background" )).toBe( "#aa0000" );
    expect( aDoc.querySelector( ".file-button" ).textContent ).toContain( aTestPath );
  } finally{
    a.fClose();
  }
});
