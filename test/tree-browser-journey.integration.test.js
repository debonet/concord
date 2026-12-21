"use strict";

const { fRunBrowserScript } = require(
  "../modules/module-eda7f67fd878cf6f/test/tree-browser-runner.js"
);

const fsTagged = ( sText, sId, sNodeId, sToken ) => {
  const nStart = sText.indexOf( sToken );
  return { sNodeId, sToken, nStart, nEnd: nStart + sToken.length,
    nSnippetStart: nStart, nSnippetEnd: sText.length,
    sSnippetText: sText.slice( nStart ), bPseudo: false, bVirtual: false };
};

const faJourneyData = () => {
  const sIntent = "{#m-journey} Keep the storage contract understandable.\n";
  const sSpec = "# Storage\n{#s-read} **Read** values.\n"
    + "## Boundary cases\n{#s-empty} Handle an empty store.\n"
    + "## Errors\n{#s-error} Report storage errors.\n"
    + "# Usage\n{#s-usage} Use the storage interface.\n";
  const sGuidance = "# Guidance\n{#g-journey} Keep the UI keyboard accessible.\n";
  const sCode = "// @implements s-read\n// @tested-by #ut-read\n"
    + "// #im-read\nfunction read(){ return '#s-read'; }\n";
  const sTest = "// @proves s-read\n/* {#ut-read} */\n"
    + "test( 'read', () => expect( read()).toBe( '#s-read' ));\n";
  const aIntent = { sPath: "intent/storage.md", sText: sIntent,
    vaKind: [ "m" ], vaNavigationGroup: [], vaTag: [ fsTagged(
      sIntent, "m-journey", "m:m-journey", "{#m-journey}"
    ) ] };
  const aSpec = { sPath: "spec/storage.md", sText: sSpec,
    vaKind: [ "s" ], vaNavigationGroup: [
      { sKey: "heading-storage", sName: "Storage", sType: "heading",
        sParentKey: null, nStartLine: 1, vaTag: [
          fsTagged( sSpec, "s-read", "s:s-read", "{#s-read}" )
        ] },
      { sKey: "heading-boundary", sName: "Boundary cases", sType: "heading",
        sParentKey: "heading-storage", nStartLine: 3, vaTag: [
          fsTagged( sSpec, "s-empty", "s:s-empty", "{#s-empty}" )
        ] },
      { sKey: "heading-errors", sName: "Errors", sType: "heading",
        sParentKey: "heading-storage", nStartLine: 5, vaTag: [
          fsTagged( sSpec, "s-error", "s:s-error", "{#s-error}" )
        ] },
      { sKey: "heading-usage", sName: "Usage", sType: "heading",
        sParentKey: null, nStartLine: 7, vaTag: [
          fsTagged( sSpec, "s-usage", "s:s-usage", "{#s-usage}" )
        ] }
    ], vaTag: [
      { ...fsTagged( sSpec, "s-read", "s:s-read", "{#s-read}" ),
        sNavigationGroupKey: "heading-storage" },
      { ...fsTagged( sSpec, "s-empty", "s:s-empty", "{#s-empty}" ),
        sNavigationGroupKey: "heading-boundary" },
      { ...fsTagged( sSpec, "s-error", "s:s-error", "{#s-error}" ),
        sNavigationGroupKey: "heading-errors" },
      { ...fsTagged( sSpec, "s-usage", "s:s-usage", "{#s-usage}" ),
        sNavigationGroupKey: "heading-usage" }
    ] };
  const aGuidance = { sPath: "guidance/storage.md", sText: sGuidance,
    vaKind: [ "g" ], vaNavigationGroup: [], vaTag: [ fsTagged(
      sGuidance, "g-journey", "g:g-journey", "{#g-journey}"
    ) ] };
  const aCode = { sPath: "src/storage.js", sText: sCode,
    vaKind: [ "c" ], vaNavigationGroup: [], vaTag: [
      fsTagged( sCode, "im-read", "impl:#im-read", "#im-read" ),
      { ...fsTagged( sCode, "s-read", "s:s-read", "s-read" ), bVirtual: true }
    ] };
  const aTest = { sPath: "test/storage.test.js", sText: sTest,
    vaKind: [ "t" ], vaNavigationGroup: [], vaTag: [
      fsTagged( sTest, "ut-read", "tu:ut-read", "#ut-read" ),
      { ...fsTagged( sTest, "s-read", "s:s-read", "s-read" ), bVirtual: true }
    ] };
  return {
    vaNode: [
      { id: "m:m-journey", sType: "m", sKey: "m-journey",
        sPath: aIntent.sPath, sLabel: "#m-journey", sText: "Storage intent",
        nLine: 1 },
      { id: "s:s-read", sType: "s", sKey: "s-read", sPath: aSpec.sPath,
        sLabel: "#s-read", sText: "Read values", nLine: 2 },
      { id: "s:s-empty", sType: "s", sKey: "s-empty", sPath: aSpec.sPath,
        sLabel: "#s-empty", sText: "Handle empty store", nLine: 4 },
      { id: "s:s-error", sType: "s", sKey: "s-error", sPath: aSpec.sPath,
        sLabel: "#s-error", sText: "Report storage errors", nLine: 6 },
      { id: "s:s-usage", sType: "s", sKey: "s-usage", sPath: aSpec.sPath,
        sLabel: "#s-usage", sText: "Use the storage interface", nLine: 8 },
      { id: "g:g-journey", sType: "g", sKey: "g-journey",
        sPath: aGuidance.sPath, sLabel: "#g-journey",
        sText: "Keep UI keyboard accessible", nLine: 2 },
      { id: "tu:ut-read", sType: "tu", sKey: "ut-read", sTestKind: "unit",
        sPath: aTest.sPath, sSourcePath: aTest.sPath, sLabel: "#ut-read",
        nLine: 2 },
      { id: "impl:#im-read", sType: "impl", sKey: "#im-read",
        sPath: aCode.sPath, sSourcePath: aCode.sPath, sLabel: "#im-read",
        nLine: 3 },
      { id: "c:src/storage.js", sType: "c", sKey: "src/storage.js",
        sPath: aCode.sPath, sLabel: "src/storage.js", nLine: 1 }
    ],
    vaEdge: [
      { sFrom: "s:s-read", sTo: "m:m-journey", sRelation: "derived from" },
      { sFrom: "s:s-empty", sTo: "m:m-journey", sRelation: "derived from" },
      { sFrom: "s:s-error", sTo: "m:m-journey", sRelation: "derived from" },
      { sFrom: "s:s-usage", sTo: "m:m-journey", sRelation: "derived from" },
      { sFrom: "impl:#im-read", sTo: "s:s-read", sRelation: "implements" },
      { sFrom: "tu:ut-read", sTo: "s:s-read", sRelation: "proves" },
      { sFrom: "impl:#im-read", sTo: "tu:ut-read", sRelation: "tested by" }
    ],
    vaModule: [{ id: "module-storage", name: "Storage", color: "#456789",
      specification_ids: [ "s-read", "s-empty", "s-error", "s-usage" ],
      files: [ aCode.sPath ],
      implementation_groups: [{ path: aCode.sPath,
        implementation_id: "#im-read", test_unit_ids: [ "#ut-read" ],
        integration_test_unit_ids: [], test_paths: [ aTest.sPath ] }] }],
    vsUnassignedSpec: [], vaModuleProposal: [], bHasModuleReport: true,
    sModuleReportStatus: "", vaSource: [ aIntent, aSpec, aGuidance, aTest, aCode ]
  };
};

// @proves s-1xji25
// @proves s-492yro
// @proves s-paybrj
// @proves s-5nelav
// @proves s-fnp72m
// @proves s-qwagh7
/* {#it-9q3m7v} */ test( "tree navigation joins files, headings, tags and evidence", () => {
  const { aDom, fClose } = fRunBrowserScript( faJourneyData());
  try{
    const aDoc = aDom.window.document;
    for( const sKind of [ "m", "s", "g", "t", "c" ] ){
      aDoc.querySelector( `#file-tabs [data-kind="${sKind}"]` ).click();
      expect( aDoc.querySelector( `#file-tabs [data-kind="${sKind}"]` )
        .getAttribute( "aria-selected" )).toBe( "true" );
    }

    aDoc.querySelector( '#file-tabs [data-kind="s"]' ).click();
    aDoc.querySelector( '.file-button[data-file-path="spec/storage.md"]' ).click();
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "spec/storage.md" );
    expect( aDoc.querySelectorAll( "#source-file h1, #source-file h2" ) )
      .toHaveLength( 4 );
    expect( aDoc.querySelector( "#source-file strong" ).textContent )
      .toBe( "Read" );
    aDoc.querySelector( '[data-navigation-group="heading-boundary"]' ).click();
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "spec/storage.md" );

    aDoc.querySelector( '#file-tabs [data-kind="modules"]' ).click();
    aDoc.querySelector( ".module-button" ).click();
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( "Boundary cases" );
    const vaHeadingToggle = Array.from(
      aDoc.querySelectorAll( ".module-navigation-heading .module-disclosure-toggle" )
    );
    expect( vaHeadingToggle ).toHaveLength( 4 );
    vaHeadingToggle[ 0 ].click();
    vaHeadingToggle[ 1 ].click();
    vaHeadingToggle[ 2 ].click();
    vaHeadingToggle[ 3 ].click();
    aDoc.querySelector( ".module-detail-file-link" ).click();
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "spec/storage.md" );

    for( const [ sKind, sPath, sTag ] of [
      [ "m", "intent/storage.md", "#m-journey" ],
      [ "g", "guidance/storage.md", "#g-journey" ]
    ] ){
      aDoc.querySelector( `#file-tabs [data-kind="${sKind}"]` ).click();
      aDoc.querySelector( `.file-button[data-file-path="${sPath}"]` ).click();
      expect( aDoc.querySelector( "#source-title" ).textContent ).toBe( sPath );
      const eTag = Array.from( aDoc.querySelectorAll( "#file-tree .tag-button" ))
        .find(( eButton ) => eButton.textContent === sTag );
      eTag.click();
      expect( aDoc.querySelector( "#source-title" ).textContent ).toBe( sTag );
    }

    aDoc.querySelector( '#file-tabs [data-kind="t"]' ).click();
    aDoc.querySelector( '.file-button[data-file-path="test/storage.test.js"]' ).click();
    const eProof = aDoc.querySelector( "#source-file a.source-reference-tag" );
    expect( eProof?.textContent ).toBe( "s-read" );
    eProof.click();
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "#s-read" );
    expect( aDoc.querySelector( "#node-relations" ).textContent )
      .toContain( "derived-from" );

    aDoc.querySelector( '#file-tabs [data-kind="c"]' ).click();
    aDoc.querySelector( '.file-button[data-file-path="src/storage.js"]' ).click();
    expect( aDoc.querySelector( "#source-file code" ).textContent )
      .toContain( "function read" );
    const eImplementationTag = Array.from(
      aDoc.querySelectorAll( "#file-tree .tag-button" )
    ).find(( eTag ) => eTag.textContent === "#im-read" );
    eImplementationTag?.click();
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toContain( "#im-read" );
    expect( aDoc.querySelector( "#source-location" ).textContent )
      .toContain( "src/storage.js" );
  }
  finally{ fClose(); }
});
