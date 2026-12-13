"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );
const { fsTreePage } = require( "../scripts/tree.js" );

// @proves s-4dzcmn

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const nContextStart = sBrowserScript.indexOf(
  "const fRenderContextPath = ( aSelected, aOptions = {}) => {"
);
const nContextEnd = sBrowserScript.indexOf( "\n};\n\nconst fsKindForTag", nContextStart ) + 3;
const sContextFunction = sBrowserScript.slice( nContextStart, nContextEnd );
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
  vm.runInNewContext(
    sMarkdownFunctions + "\n" + sSelectedFunction + "\n" + sContextFunction
      + "\nmodule.exports = fRenderContextPath;",
    aContext
  );
  return {
    aDom, aContext, fRenderContextPath: aContext.module.exports,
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
  const vaLinks = Array.from( eParentCard.querySelectorAll( ".context-locations a" ));
  expect( vaLinks.map(( eLink ) => [ eLink.textContent, eLink.getAttribute( "href" ) ]) )
    .toEqual([
      [ "specs/tree-context.md", "#file=specs%2Ftree-context.md" ],
      [ "L2-L4", "#node=s%3As-parent" ]
    ]);
  vaLinks[ 0 ].click();
  expect( a.vaFiles ).toHaveLength( 1 );
  expect( a.vaFiles[ 0 ][ 0 ] ).toBe( "specs/tree-context.md" );
  vaLinks[ 1 ].click();
  expect( a.vaSelected[ 0 ][ 0 ] ).toBe( "s:s-parent" );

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

  aPage.window.close();
  a.aDom.window.close();
});
