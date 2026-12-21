"use strict";

const { fRunBrowserScript, fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );
const { faTreeData, fsTreePage } = require( "../scripts/tree.js" );
const { faModulesFromAcceptedMap } = require( "../scripts/tree-accepted-map.js" );
const { faMarker, fModel } = require( "../../../test/tree-test-support.js" );

// @proves s-4dzcmn

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nContextStart = sBrowserScript.indexOf(
  "const fRenderContextPath = ( aSelected, aOptions = {}) => {"
);
const nContextEnd = sBrowserScript.indexOf( "\n};\n\nconst fsKindForTag", nContextStart ) + 3;
const sContextFunction = sBrowserScript.slice( nContextStart, nContextEnd );
const nKindStart = sBrowserScript.indexOf( "const fsKindForTag = ( aSource, aTag ) => {" );
const nKindEnd = sBrowserScript.indexOf( "\n};", nKindStart ) + 3;
const sKindFunction = sBrowserScript.slice( nKindStart, nKindEnd );
const nLabelStart = sBrowserScript.indexOf( "const fsTreeTagLabel = ( sToken ) => {" );
const nLabelEnd = sBrowserScript.indexOf( "\n};", nLabelStart ) + 3;
const sLabelFunction = sBrowserScript.slice( nLabelStart, nLabelEnd );
const nMarkdownStart = sBrowserScript.indexOf( "function fLanguageForSnippet(" );
const nMarkdownEnd = sBrowserScript.indexOf(
  "\nfunction fAppendHighlightedCode(", nMarkdownStart
);
const sMarkdownFunctions = sBrowserScript.slice( nMarkdownStart, nMarkdownEnd );
const nSelectedStart = sBrowserScript.indexOf(
  "function fRenderSelectedSnippet("
);
const nSelectedEnd = sBrowserScript.indexOf(
  "\n}\n\n// @implements s-fnp72m", nSelectedStart
) + 2;
const sSelectedFunction = sBrowserScript.slice( nSelectedStart, nSelectedEnd );

const faHarness = () => {
  const aDom = new JSDOM( "<!doctype html><html><body><div id=\"context-path\"></div></body></html>" );
  const document = aDom.window.document;
  const ePath = document.getElementById( "context-path" );
  const vaSelected = [];
  const vaFiles = [];
  const aMotive = {
    id: "m:m-root", sType: "m", sKey: "m-root",
    sPath: "intent/tree-context.md",
    sText: "# Human **intent**\n\n> Keep the quote.\n\n<script>window.pwned=true</script>"
  };
  const aParentSpec = {
    id: "s:s-parent", sType: "s", sKey: "s-parent",
    sPath: "specs/tree-context.md",
    sText: "# Parent **contract**\n\n> Parent quote."
  };
  const aSelectedSpec = {
    id: "s:s-selected", sType: "s", sKey: "s-selected",
    sPath: "specs/tree-context.md",
    sText: "# Selected **contract**\n\n> Selected quote."
  };
  const aImplementation = {
    id: "impl:#im-context", sType: "impl", sKey: "#im-context",
    sPath: "src/context.js"
  };
  const aUnit = {
    id: "tu:ut-context", sType: "tu", sKey: "ut-context"
  };
  const maNode = new Map([
    [ aMotive.id, aMotive ],
    [ aParentSpec.id, aParentSpec ],
    [ aSelectedSpec.id, aSelectedSpec ],
    [ aImplementation.id, aImplementation ],
    [ aUnit.id, aUnit ]
  ]);
  const vaBreadcrumb = [ aSelectedSpec.id ];
  const aContext = {
    module: { exports: null },
    document,
    eSourceFile: document.createElement( "div" ),
    ePath,
    maNode,
    vaBreadcrumb,
    aGraph: { vaEdge: [
      { sFrom: aSelectedSpec.id, sTo: aParentSpec.id, sRelation: "derived from" },
      { sFrom: aParentSpec.id, sTo: aMotive.id, sRelation: "derived from" }
    ] },
    fe( sTag, sText, sClass ){
      const eElement = document.createElement( sTag );
      if( sText !== null && sText !== undefined ){
        eElement.textContent = sText;
      }
      if( sClass ){ eElement.className = sClass;}
      return eElement;
    },
    fsNodeTagLabel: ( aNode ) => "#" + aNode.sKey,
    fsNodeTypeName: ( aNode ) => aNode.sType === "m" ? "Motive" : "Specification",
    fApplyModuleTagColor: () => {},
    faNodeSourceTag: ( aNode ) => ({
      aSource: { sPath: aNode.sPath },
      aTag: { sNodeId: aNode.id },
      nStartLine: 2,
      nEndLine: 4
    }),
    fsKindForTag: () => "s",
    fSelectNode: ( ...vaArgs ) => vaSelected.push( vaArgs ),
    fSelectFile: ( ...vaArgs ) => vaFiles.push( vaArgs )
  };
  fRunBrowserSnippet(
    [ sMarkdownFunctions, sSelectedFunction, sContextFunction,
      sKindFunction, sLabelFunction ], aContext,
    "module.exports = { fRenderContextPath, fsKindForTag, fsTreeTagLabel };"
  );
  return {
    aDom, aContext, fRenderContextPath: aContext.module.exports.fRenderContextPath,
    aMotive, aParentSpec, aSelectedSpec, aImplementation, aUnit,
    ePath, vaSelected, vaFiles
  };
};

// @proves s-u5vc2t
// @proves s-zfoabw
// @proves s-les80t
// @proves s-ou7iko
// @proves s-fjnkuo
// @proves s-znpy76
// @proves s-4dzcmn
/* {#ut-s2rzzz} */ test( "context path expands formatted ancestry and links each source location", () => {
  const a = faHarness();
  a.aContext.vaBreadcrumb = [
    a.aMotive.id, a.aParentSpec.id, a.aSelectedSpec.id, a.aUnit.id
  ];

  a.fRenderContextPath( a.aUnit );

  expect( a.ePath.hidden ).toBe( false );
  expect( Array.from( a.ePath.querySelectorAll( ".context-card" )) )
    .toHaveLength( 3 );
  expect( Array.from( a.ePath.querySelectorAll( ".context-heading a" ),
    ( eLink ) => eLink.textContent )).toEqual([
    "#m-root", "#s-parent", "#s-selected"
  ]);
  const eMotiveText = a.ePath.querySelector( ".context-card .context-text" );
  expect( eMotiveText.querySelector( "h1 strong" ).textContent )
    .toBe( "intent" );
  expect( eMotiveText.querySelector( "blockquote" ).textContent )
    .toBe( "Keep the quote." );
  expect( eMotiveText.querySelector( "script" ) ).toBeNull();
  expect( eMotiveText.textContent ).toContain( "<script>window.pwned=true</script>" );

  const eParentCard = a.ePath.querySelectorAll( ".context-card" )[ 1 ];
  eParentCard.querySelector( ".context-heading a" ).click();
  expect( a.vaSelected[ 0 ][ 0 ] ).toBe( a.aParentSpec.id );
  expect( a.vaSelected[ 0 ][ 1 ] ).toMatchObject({
    bPushHistory: true,
    vaBreadcrumb: [ a.aMotive.id, a.aParentSpec.id ]
  });
  const vaLinks = Array.from( eParentCard.querySelectorAll( ".context-locations a" ));
  expect( vaLinks.map(( eLink ) => [ eLink.textContent, eLink.getAttribute( "href" ) ]) )
    .toEqual([
      [ "specs/tree-context.md", "#file=specs%2Ftree-context.md" ],
      [ "L2-L4", "#node=s%3As-parent" ]
    ]);
  vaLinks[ 0 ].click();
  expect( a.vaFiles ).toHaveLength( 1 );
  expect( a.vaFiles[ 0 ][ 0 ] ).toBe( "specs/tree-context.md" );
  expect( a.vaFiles[ 0 ][ 1 ] ).toMatchObject({
    bPushHistory: true,
    sTab: "s",
    vaBreadcrumb: [ a.aMotive.id, a.aParentSpec.id ]
  });
  vaLinks[ 1 ].click();
  expect( a.vaSelected[ 0 ][ 0 ] ).toBe( "s:s-parent" );
  expect( a.vaSelected[ 0 ][ 1 ] ).toMatchObject({
    bPushHistory: true,
    vaBreadcrumb: [ a.aMotive.id, a.aParentSpec.id ]
  });

  // Context source links choose the matching artifact tab, with unknown
  // source types falling back to the source's first declared kind.
  const fKindForTag = a.aContext.module.exports.fsKindForTag;
  expect( fKindForTag({}, { sNodeId: "t:test" }) ).toBe( "t" );
  expect( fKindForTag({}, { sNodeId: "c:code" }) ).toBe( "c" );
  expect( fKindForTag({ vaKind: [ "g" ] }, { sNodeId: "other:node" }) )
    .toBe( "g" );
  expect( fKindForTag({}, { sNodeId: "other:node" }) ).toBe( "c" );
  const fTreeTagLabel = a.aContext.module.exports.fsTreeTagLabel;
  expect( fTreeTagLabel( "@implements #im-code, #s-contract@abcdef0" ) )
    .toBe( "@implements #im-code, #s-contract" );
  expect( fTreeTagLabel( "{#s-contract <m-source}" ) ).toBe( "#s-contract" );
  expect( fTreeTagLabel( "plain label" ) ).toBe( "plain label" );

  const aPage = new JSDOM( fsTreePage({ bHasModuleReport: false }) );
  const sStyle = aPage.window.document.querySelector( "style" ).textContent;
  expect( sStyle ).toMatch(
    /\.context-text\.markdown-snippet blockquote \{[^}]*border-left:3px solid var\(--accent\)/
  );
  expect( sStyle ).toMatch( /--bg:#f3f6fa/ );
  expect( sStyle ).toMatch( /--accent:#146c7a/ );
  expect( sStyle ).toMatch( /--bg:#101922/ );
  expect( sStyle ).toMatch( /--accent:#77c6d2/ );

  a.fRenderContextPath({ id: "m:m-root", sType: "m" });
  expect( a.ePath.hidden ).toBe( true );
  expect( a.ePath.childElementCount ).toBe( 0 );

  a.aContext.vaBreadcrumb = [
    a.aMotive.id, a.aParentSpec.id, a.aImplementation.id, a.aUnit.id
  ];
  a.fRenderContextPath( a.aUnit );
  expect( Array.from( a.ePath.children, ( eNode ) => eNode.className )).toEqual([
    "context-card", "context-arrow", "context-card", "context-arrow",
    "context-collapsed", "context-arrow"
  ]);
  expect( Array.from( a.ePath.querySelectorAll( ".context-heading a" ),
    ( eLink ) => eLink.textContent )).toEqual([ "#m-root", "#s-parent" ]);

  a.aContext.vaBreadcrumb = [ a.aSelectedSpec.id ];
  a.fRenderContextPath( a.aSelectedSpec, { bFromTree: true });
  expect( a.ePath.hidden ).toBe( true );
  expect( a.ePath.childElementCount ).toBe( 0 );

  // A selection without a motive or specification ancestor has no lineage
  // cards, while a plain specification selection retains its own card.
  a.aContext.vaBreadcrumb = [];
  a.fRenderContextPath( a.aImplementation, { bFromTree: true });
  expect( a.ePath.hidden ).toBe( true );
  a.aContext.vaBreadcrumb = [ a.aSelectedSpec.id ];
  a.fRenderContextPath( a.aSelectedSpec );
  expect( Array.from( a.ePath.querySelectorAll( ".context-heading a" ),
    ( eLink ) => eLink.textContent )).toEqual([ "#m-root", "#s-parent" ]);

  // Ancestors without a source location still show their specification text,
  // while omitting the location controls that would otherwise be misleading.
  a.aContext.aGraph.vaEdge = [
    { sFrom: a.aSelectedSpec.id, sTo: a.aParentSpec.id,
      sRelation: "derived from" },
    { sFrom: a.aParentSpec.id, sTo: a.aMotive.id,
      sRelation: "derived from" }
  ];
  a.aContext.faNodeSourceTag = ( aNode ) => (
    aNode.id === a.aParentSpec.id ? null : {
      aSource: { sPath: aNode.sPath },
      aTag: { sNodeId: aNode.id },
      nStartLine: 2,
      nEndLine: 4
    }
  );
  a.fRenderContextPath( a.aSelectedSpec );
  const eSourceLessParent = a.ePath.querySelectorAll( ".context-card" )[ 1 ];
  expect( eSourceLessParent.querySelector( ".context-text" ).textContent )
    .toContain( "Parent contract" );
  expect( eSourceLessParent.querySelector( ".context-locations" ) ).toBeNull();

  // Broken parent cycles stop at the seen node, and source-less ancestors
  // still render their contract text without a misleading location link.
  a.aContext.aGraph.vaEdge = [
    { sFrom: a.aSelectedSpec.id, sTo: a.aParentSpec.id,
      sRelation: "derived from" },
    { sFrom: a.aParentSpec.id, sTo: a.aSelectedSpec.id,
      sRelation: "derived from" }
  ];
  a.aContext.vaBreadcrumb = [ a.aSelectedSpec.id ];
  a.aContext.faNodeSourceTag = () => null;
  a.fRenderContextPath( a.aSelectedSpec );
  expect( a.ePath.hidden ).toBe( true );
  expect( a.ePath.querySelectorAll( ".context-heading a" ) ).toHaveLength( 0 );
  expect( a.ePath.querySelector( ".context-locations" ) ).toBeNull();

  aPage.window.close();
  a.aDom.window.close();
});

// @proves s-g8cw6n
/* {#ut-ymdnkf} */ test( "clicking a collapsed module heading opens its source location", () => {
  const aModel = fModel();
  const sText = "# Purpose\n* {#s-aaaaaa}Purpose contract.\n"
    + "## Nested\n* {#s-bbbbbb}Nested contract.\n";
  const vaMarker = [
    faMarker( "s", "s-aaaaaa", "Purpose contract.", "specs/alpha.md", 2,
      sText.indexOf( "{#s-aaaaaa}" )),
    faMarker( "s", "s-bbbbbb", "Nested contract.", "specs/alpha.md", 4,
      sText.indexOf( "{#s-bbbbbb}" ))
  ];
  const sBetaText = "# Purpose\n* {#s-cccccc}Second purpose contract.\n"
    + "# Another\n* {#s-dddddd}Another contract.\n";
  const aBetaMarker = faMarker( "s", "s-cccccc", "Second purpose contract.",
    "specs/beta.md", 2, sBetaText.indexOf( "{#s-cccccc}" ));
  const aOtherMarker = faMarker( "s", "s-dddddd", "Another contract.",
    "specs/beta.md", 4, sBetaText.indexOf( "{#s-dddddd}" ));
  aModel.vaSpecParsed = [ ...aModel.vaSpecParsed.filter(( aSource ) => (
    !aSource.sPath.startsWith( "specs/" )
  )), { sPath: "specs/alpha.md", sText, vaMarker },
  { sPath: "specs/beta.md", sText: sBetaText,
    vaMarker: [ aBetaMarker, aOtherMarker ] } ];
  aModel.vaMarker = [ ...aModel.vaMarker.filter(( aNode ) => aNode.sType !== "s" ),
    ...vaMarker, aBetaMarker, aOtherMarker ];
  const aModules = faModulesFromAcceptedMap( aModel, { modules: [{
    id: "module-1234567890abcdef", name: "Tree Browser",
    purpose: "Browse specifications and source.",
    directory: "modules/tree-browser",
    source_files: [ "specs/alpha.md", "specs/beta.md", "test/tree.test.js", "src/tree.js",
      "guidance/tree.md" ], dependencies: []
  }] });
  const { aDom, fClose } = fRunBrowserScript( faTreeData( aModel, { aModules }));
  try{
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-modules" ).click();
  aDoc.querySelector( ".module-button" ).click();

  const eDisclosure = aDoc.querySelector(
    '[data-module-navigation-heading="Purpose"]'
  );
  const eToggle = eDisclosure.querySelector( ":scope > .module-disclosure-toggle" );
  const eHeading = eDisclosure.querySelector( ":scope > .module-source-link" );
  expect( eToggle.getAttribute( "aria-expanded" ) ).toBe( "false" );
  expect( eDisclosure.querySelector( ":scope > .module-disclosure-children" ).hidden )
    .toBe( true );
  expect( eHeading.getAttribute( "href" ) )
    .toBe( "#file=specs%2Falpha.md&line=1" );

  eHeading.click();

  expect( eToggle.getAttribute( "aria-expanded" ) ).toBe( "true" );
  expect( eDisclosure.querySelector( ":scope > .module-disclosure-children" ).hidden )
    .toBe( false );
  expect( aDoc.querySelector( "#source-title" ).textContent )
    .toBe( "specs/alpha.md" );
  expect( aDom.window.history.state ).toMatchObject({
    nAnchorLine: 1,
    sNavigationGroupKey: expect.any( String )
  });
  } finally{
    fClose();
  }
});
