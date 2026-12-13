"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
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
  eLeftPane.scrollTop = 23;
  const eFileTree = document.querySelector( "#tree" );
  const eFileTabs = document.querySelector( "#tabs" );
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
  vm.runInNewContext( sNodeLabel + "\n" + sTreeLabel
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
    sSelectedNavigationGroupKey: null,
    sSelected: aOptions.sSelected || null,
    sSelectedModuleId: null,
    sSelectedProposalId: null,
    sExpandedModuleId: null,
    asExpandedFile: new Set([ sPath ]),
    aExpandedFileView: null,
    aGraph: { vaSource: [ aSource ] },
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
  vm.runInNewContext( sFunction + "\nmodule.exports = fRenderFileTree;", aContext );
  aContext.module.exports();
  return { aDom, eFileTree, eLeftPane, vaSelected, vaFileSelected };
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
// @proves s-o5uz5a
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
    eTag.click();
    expect( aGuidance.vaSelected[ 0 ][ 1 ].sToken ).toBe( "#g-guide01" );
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
});
