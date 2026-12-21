"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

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
const nNodeLabelStart = sBrowserScript.indexOf( "const fsNodeTagLabel = " );
const nNodeLabelEnd = sBrowserScript.indexOf( "\nconst fsNodeTypeName", nNodeLabelStart );
const sNodeLabel = sBrowserScript.slice( nNodeLabelStart, nNodeLabelEnd );
const nTreeLabelStart = sBrowserScript.indexOf( "const fsTreeTagLabel = " );
const nTreeLabelEnd = sBrowserScript.indexOf( "\nconst fsTagPreview", nTreeLabelStart );
const sTreeLabel = sBrowserScript.slice( nTreeLabelStart, nTreeLabelEnd );

const faRenderHarness = ( sPath, sKind, vaNavigationGroup, vaTag, aOptions = {} ) => {
  const aDom = new JSDOM( "<div id='tabs'></div><ul id='tree'></ul>" );
  const document = aDom.window.document;
  const eLeftPane = document.createElement( "div" );
  document.body.appendChild( eLeftPane );
  eLeftPane.scrollTop = 23;
  const eFileTree = document.querySelector( "#tree" );
  const eFileTabs = document.querySelector( "#tabs" );
  eLeftPane.appendChild( eFileTabs );
  eLeftPane.appendChild( eFileTree );
  const eTab = document.createElement( "button" );
  eTab.dataset.kind = sKind;
  eTab.textContent = sKind;
  eFileTabs.appendChild( eTab );
  const aSource = {
    sPath,
    sText: "source text",
    vaKind: [ sKind ],
    vaNavigationGroup,
    vaTag
  };
  const maNode = new Map(( aOptions.vaNode || []).map(( aNode ) => [
    aNode.id, aNode
  ]));
  const aLabelContext = { module: { exports: null }, maNode };
  fRunBrowserSnippet( sNodeLabel + "\n" + sTreeLabel
    + "\nmodule.exports = fsTreeTagDisplay;", aLabelContext );
  const vaSelected = [];
  const vaFileSelected = [];
  const fe = ( sTag, sText = null, sClass = "" ) => {
    const eElement = document.createElement( sTag );
    if( sText !== null ){ eElement.textContent = sText;}
    if( sClass ){ eElement.className = sClass;}
    return eElement;
  };
  const aContext = {
    Array,
    String,
    document,
    module: { exports: null },
    eLeftPane,
    eFileTree,
    eFileTabs,
    sActiveTab: sKind,
    sCurrentPath: sPath,
    sSelectedTagKey: aOptions.sSelectedTagKey || null,
    sSelectedNavigationGroupKey: aOptions.sSelectedNavigationGroupKey || null,
    sSelected: aOptions.sSelected || null,
    sSelectedModuleId: null,
    sSelectedProposalId: null,
    sExpandedModuleId: null,
    asExpandedFile: new Set([ sPath ]),
    aExpandedFileView: null,
    aGraph: { vaSource: aOptions.vaSource || [ aSource ] },
    maNode,
    fsTreeTagDisplay: aLabelContext.module.exports,
    fsTagKey: ( sSourcePath, aTag ) => sSourcePath + "#" + aTag.nStart,
    fsTagPreview: ( aSourceForTag, aTag ) => aTag.sSnippetText || "",
    fApplyModuleTagColor: ( eTag, sNodeId ) => {
      if( sNodeId ){ eTag.classList.add( "colored-tag" );}
    },
    fSelectTag: ( ...vaArg ) => vaSelected.push( vaArg ),
    fSelectFile: ( ...vaArg ) => vaFileSelected.push( vaArg ),
    fe
  };
  fRunBrowserSnippet( sFunction + "\nmodule.exports = fRenderFileTree;", aContext );
  aContext.module.exports();
  return { aDom, eFileTree, eFileTabs, eLeftPane, vaSelected, vaFileSelected,
    fRender: aContext.module.exports };
};

const faGroup = ( sKey, sName, sType, sParentKey, vaTag = [] ) => ({
  sKey,
  sName,
  sType,
  sParentKey,
  nStartLine: 1,
  vaTag
});

const faTag = ( sToken, nStart, sNavigationGroupKey ) => ({
  sToken,
  nStart,
  sNodeId: null,
  sNavigationGroupKey
});

// @proves s-s906ft
// @proves s-q8m2v5
// @proves s-po5x3x
// @proves s-0scbtx
// @proves s-p7cquo
// @proves s-l54zgw
// @proves s-qtvmr3
// @proves s-v96kym
// @proves s-1gc96f
// @proves s-bmmmrm
// @proves s-ic5kke
// @proves s-492yro
/* {#ut-bi86pp} */ test( "file rendering nests tags under Markdown headings and code declarations", () => {
  const aMarkdown = faRenderHarness( "specs/example.md", "specs", [
    faGroup( "heading:1", "Purpose", "heading", null, [
      faTag( "#s-aaaaaa", 1, "heading:1" )
    ]),
    faGroup( "heading:2", "Details", "heading", "heading:1", [
      faTag( "#s-bbbbbb", 2, "heading:2" )
    ]),
    faGroup( "heading:3", "Nested", "heading", "heading:2", [
      faTag( "#s-cccccc", 3, "heading:3" )
    ])
  ], [
    faTag( "#s-aaaaaa", 1, "heading:1" ),
    faTag( "#s-bbbbbb", 2, "heading:2" ),
    faTag( "#s-cccccc", 3, "heading:3" )
  ]);
  try{
    const eFileButton = aMarkdown.eFileTree.querySelector( ".file-button" );
    expect( eFileButton.getAttribute( "aria-expanded" )).toBe( "true" );
    expect( eFileButton.getAttribute( "aria-current" )).toBe( "true" );
    eFileButton.getBoundingClientRect = () => ({ top: 17 });
    eFileButton.click();
    expect( aMarkdown.vaFileSelected[ 0 ]).toEqual([
      "specs/example.md", {
        bPushHistory: true, bFromTree: true, nLeftViewportTop: 17
      }
    ]);
    const eHeadings = aMarkdown.eFileTree.querySelectorAll(
      ".navigation-group-button"
    );
    expect( Array.from( eHeadings, ( eNode ) => eNode.textContent )).toEqual([
      "Purpose", "Details", "Nested"
    ]);
    const ePurpose = aMarkdown.eFileTree.querySelector(
      '[data-navigation-group="heading:1"]'
    );
    const eDetails = aMarkdown.eFileTree.querySelector(
      '[data-navigation-group="heading:2"]'
    );
    const eNested = aMarkdown.eFileTree.querySelector(
      '[data-navigation-group="heading:3"]'
    );
    expect( ePurpose.parentElement.parentElement.contains( eDetails )).toBe( true );
    expect( eDetails.parentElement.parentElement.contains( eNested )).toBe( true );
    expect( ePurpose.parentElement.textContent ).toContain( "#s-aaaaaa" );
    expect( eDetails.parentElement.textContent ).toContain( "#s-bbbbbb" );
    expect( eNested.parentElement.textContent ).toContain( "#s-cccccc" );
    expect( ePurpose.getAttribute( "aria-label" )).toBe( "Open heading Purpose" );
    expect( ePurpose.href ).toContain( "#file=specs%2Fexample.md&line=1" );
    eDetails.getBoundingClientRect = () => ({ top: 31 });
    eDetails.click();
    expect( aMarkdown.vaFileSelected[ 1 ]).toEqual([
      "specs/example.md", {
        bPushHistory: true, nAnchorLine: 1,
        sNavigationGroupKey: "heading:2", bFromTree: true,
        nLeftViewportTop: 31
      }
    ]);
  } finally{
    aMarkdown.aDom.window.close();
  }

  const aCode = faRenderHarness( "src/example.js", "code", [
    faGroup( "function:outer", "outer", "function", null ),
    faGroup( "function:inner", "inner", "function", "function:outer", [
      faTag( "#s-dddddd", 4, "function:inner" )
    ]),
    faGroup( "function:sibling", "sibling", "function", null, [
      faTag( "#s-eeeeee", 5, "function:sibling" )
    ])
  ], [
    faTag( "#s-dddddd", 4, "function:inner" ),
    faTag( "#s-eeeeee", 5, "function:sibling" )
  ]);
  try{
    const eOuter = aCode.eFileTree.querySelector(
      '[data-navigation-group="function:outer"]'
    );
    const eInner = aCode.eFileTree.querySelector(
      '[data-navigation-group="function:inner"]'
    );
    const eSibling = aCode.eFileTree.querySelector(
      '[data-navigation-group="function:sibling"]'
    );
    expect( eOuter.parentElement.parentElement.contains( eInner )).toBe( true );
    expect( eOuter.parentElement.textContent ).toContain( "#s-dddddd" );
    expect( eSibling.parentElement.textContent ).toContain( "#s-eeeeee" );
  } finally{
    aCode.aDom.window.close();
  }

  const aGuidance = faRenderHarness( "guidance/example.md", "g", [], [
    { ...faTag( "#g-guide01", 1, null ), sNodeId: "g:g-guide01",
      sSnippetText: "guidance preview only" },
    { ...faTag( "@proves s-aaaaaa@1234567", 2, null ),
      sSnippetText: "proof directive preview" }
  ], { vaNode: [
    { id: "g:g-guide01", sType: "g", sKey: "g-guide01" }
  ]});
  try{
    const eFile = aGuidance.eFileTree.querySelector( ".file-button" );
    const eTag = aGuidance.eFileTree.querySelector( ".tag-button" );
    expect( eFile.textContent ).toContain( "guidance/example.md" );
    expect( eTag.textContent ).toBe( "#g-guide01" );
    expect( eTag.title ).toBe( "guidance preview only" );
    expect( aGuidance.eFileTree.textContent ).not.toContain( "guidance preview only" );
    expect( aGuidance.eFileTree.textContent ).not.toContain( "proof directive preview" );
    expect( eTag.getAttribute( "aria-label" )).toBe(
      "#g-guide01 in guidance/example.md"
    );
    eTag.getBoundingClientRect = () => ({ top: 42 });
    eTag.click();
    expect( aGuidance.vaSelected[ 0 ][ 1 ].sToken ).toBe( "#g-guide01" );
    expect( aGuidance.vaSelected[ 0 ][ 2 ]).toEqual({
      bPushHistory: true, bFromTree: true, nLeftViewportTop: 42
    });
  } finally{
    aGuidance.aDom.window.close();
  }

  const aTestFile = "test/example.test.js";
  const aTests = faRenderHarness( aTestFile, "t", [], [
    { ...faTag( "#ut-unit01", 1, null ), sNodeId: "tu:ut-unit01",
      sSnippetText: "unit test preview" },
    { ...faTag( "#it-integ01", 2, null ), sNodeId: "tu:it-integ01" },
    { ...faTag( "@proves s-aaaaaa@1234567", 3, null ) }
  ], { vaNode: [
    { id: "tu:ut-unit01", sType: "tu", sKey: "ut-unit01", sTestKind: "unit" },
    { id: "tu:it-integ01", sType: "tu", sKey: "it-integ01",
      sTestKind: "integration" }
  ], sSelectedTagKey: aTestFile + "#1", sSelected: "tu:ut-unit01" });
  try{
    const vaTag = aTests.eFileTree.querySelectorAll( ".tag-button, .tag-current" );
    const eCurrent = aTests.eFileTree.querySelector( '[aria-current="page"]' );
    expect( eCurrent.tagName ).toBe( "SPAN" );
    expect( eCurrent.textContent ).toBe( "#ut-unit01 · Unit" );
    expect( eCurrent.classList.contains( "colored-tag" )).toBe( true );
    const eIntegration = Array.from( vaTag ).find(( eTag ) => (
      eTag.textContent === "#it-integ01 · Integration"
    ));
    expect( eIntegration.tagName ).toBe( "BUTTON" );
    expect( eIntegration.classList.contains( "tag-button" )).toBe( true );
    expect( aTests.eFileTree.textContent ).not.toContain( "@proves" );
  } finally{
    aTests.aDom.window.close();
  }

  const aDirectiveCode = faRenderHarness( "src/example.js", "c", [], [
    faTag( "@implements s-aaaaaa@1234567", 1, null )
  ]);
  try{
    const eDirective = aDirectiveCode.eFileTree.querySelector( ".tag-button" );
    expect( eDirective.textContent ).toBe( "@implements #s-aaaaaa" );
    expect( eDirective.getAttribute( "aria-label" )).toBe(
      "@implements s-aaaaaa@1234567 in src/example.js"
    );
  } finally{
    aDirectiveCode.aDom.window.close();
  }

  const aGrouped = faRenderHarness( "specs/grouped.md", "s", [
    faGroup( "heading:current", "Current", "heading", null, [
      faTag( "#s-current", 1, "heading:current" )
    ]),
    faGroup( "heading:empty", "Empty", "heading", null, [] ),
    faGroup( "heading:orphan-child", "Orphan child", "heading",
      "heading:missing", [ faTag( "#s-hidden", 2, "heading:orphan-child" ) ])
  ], [
    { ...faTag( "#im-persistent", 3, null ), sNodeId: "impl:#im-persistent",
      bPseudo: true },
    { ...faTag( "#im-persistent", 4, null ), sNodeId: "impl:#im-persistent",
      bPseudo: true },
    faTag( "@proves s-current", 5, null ),
    faTag( "#s-current", 6, "heading:current" )
  ], { vaNode: [{ id: "impl:#im-persistent", sType: "impl",
    sKey: "#im-persistent" }, { id: "s:s-current", sType: "s",
    sKey: "s-current" }], sCurrentPath: "specs/grouped.md",
    sSelectedNavigationGroupKey: "heading:current", sSelected: "s:s-current" });
  try{
    expect( Array.from( aGrouped.eFileTree.querySelectorAll( ".tag-button" ))
      .filter(( eTag ) => eTag.textContent === "#im-persistent" )).toHaveLength( 1 );
    expect( aGrouped.eFileTree.querySelector( ".navigation-group-button" )
      .tagName ).toBe( "SPAN" );
    expect( aGrouped.eFileTree.textContent ).not.toContain( "@proves" );
    expect( aGrouped.eFileTree.textContent ).not.toContain( "Orphan child" );
  } finally{
    aGrouped.aDom.window.close();
  }

  const aEmptyCategory = faRenderHarness( "specs/unused.md", "s", [], [], {
    vaSource: []
  });
  try{
    expect( aEmptyCategory.eFileTree.textContent )
      .toContain( "No files in this category." );
  } finally{
    aEmptyCategory.aDom.window.close();
  }

  const vaFocusCases = [
    [ "tag", [ faGroup( "heading:focus", "Focus", "heading", null, [
      faTag( "#s-focus", 1, "heading:focus" )
    ]) ], [ faTag( "#s-focus", 1, "heading:focus" ) ],
      '[data-tag-key="specs/focus.md#1"]',
      ( aFocused ) => aFocused.eFileTree.querySelector(
        '[data-tag-key="specs/focus.md#1"]' ) ],
    [ "group", [ faGroup( "heading:focus", "Focus", "heading", null ) ],
      [], '[data-navigation-group="heading:focus"]',
      ( aFocused ) => aFocused.eFileTree.querySelector(
        '[data-navigation-group="heading:focus"]' ) ],
    [ "file", [], [], '.file-button[data-file-path="specs/focus.md"]',
      ( aFocused ) => aFocused.eFileTree.querySelector( ".file-button" ) ],
    [ "tab", [], [], '[data-kind="specs"]',
      ( aFocused ) => aFocused.eFileTabs.querySelector( '[data-kind="specs"]' ) ]
  ];
  vaFocusCases.forEach(([ sFocusTarget, vaGroup, vaTag, sSelector, fTarget ]) => {
    const aFocused = faRenderHarness( "specs/focus.md", "specs", vaGroup,
      vaTag );
    try{
      const eSelectedTarget = fTarget( aFocused );
      eSelectedTarget.getBoundingClientRect = () => ({ top: 9 });
      eSelectedTarget.focus();
      eSelectedTarget.click();
      aFocused.fRender();
      const eRestored = aFocused.aDom.window.document.activeElement;
      expect({ sFocusTarget, bMatched: eRestored.matches( sSelector ) })
        .toEqual({ sFocusTarget, bMatched: true });
      expect( eRestored === eSelectedTarget ).toBe( sFocusTarget === "tab" );
    } finally{
      aFocused.aDom.window.close();
    }
  });

});
