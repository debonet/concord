// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
"use strict";

const { fRunBrowserScript, fRunBrowserSnippet } = require( "./tree-browser-runner.js" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const sBrowserScript = fs.readFileSync(
  path.resolve( __dirname, "../scripts/tree-browser.js" ), "utf8"
);

const faData = ( sPath, sText, sKind, vaNavigationGroup ) => ({
  vaNode: [],
  vaEdge: [],
  vaModule: [],
  vsUnassignedSpec: [],
  vaModuleProposal: [],
  bHasModuleReport: true,
  sModuleReportStatus: "",
  vaSource: [{ sPath, sText, vaKind: [ sKind ], vaTag: [], vaNavigationGroup }]
});

const fCreateBrowser = ( aData ) => fRunBrowserScript( aData, {
  fBeforeLoad( aWindow ){
    aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
      if( this.matches( "#source-view" )){
        return { top: 100, bottom: 400, height: 300 };
      }
      if( this.matches( "#source-file [data-source-line]" )){
        return { top: 240, bottom: 260, height: 20 };
      }
      return { top: 20, bottom: 40, height: 20 };
    };
    Object.defineProperty( aWindow.HTMLElement.prototype, "clientHeight", {
      get(){ return this.matches( "#source-view" ) ? 300 : 0; }
    });
  }
});

// @proves s-y7h3u2
/* {#ut-gq0ehg} */ test( "navigation selection requests the full source at its heading line", () => {
  const nStart = sBrowserScript.indexOf(
    "const fSelectFile = ( sPath, aOptions = {}) => {"
  );
  const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
  const sFunction = sBrowserScript.slice( nStart, nEnd );
  const vaShowSource = [];
  const aContext = {
    module: { exports: null },
    maSource: new Map([[ "specs/widget.md", { sPath: "specs/widget.md" } ]]),
    maNode: new Map(),
    asExpandedFile: new Set(),
    sActiveTab: "s",
    sPreferredSpecTab: "s",
    sCurrentPath: null,
    sSelectedTagKey: null,
    sSelectedNavigationGroupKey: null,
    sSelected: null,
    vaBreadcrumb: [],
    eLeftPane: { scrollTop: 0 },
    eSourceView: {},
    eSourceFile: {},
    document: { getElementById: () => ({ replaceChildren(){}, hidden: false }) },
    fSetHistory(){}, fRenderFileTree(){}, fPreserveLeftSelectionPosition(){},
    fAnimateFileTransition(){},
    fShowSource: ( ...vaArgs ) => vaShowSource.push( vaArgs ),
    fScrollElementToThird(){}, fRenderBreadcrumb(){}, fRenderContextPath(){}
  };
  fRunBrowserSnippet( sFunction + "\nmodule.exports = fSelectFile;", aContext );
  aContext.module.exports( "specs/widget.md", {
    bFromTree: true, sNavigationGroupKey: "heading:api", nAnchorLine: 3
  });

  expect( nStart ).toBeGreaterThanOrEqual( 0 );
  expect( vaShowSource ).toEqual([[ "specs/widget.md", 3 ]]);
});

// @proves s-mj7kdq
/* {#ut-di23qu} */ test( "function navigation scrolls code without assigning heading lines", () => {
  const a = fCreateBrowser( faData( "src/widget.js",
    "export function widget(){\n  return true;\n}\n", "c", [
      { sKey: "function-widget", sType: "function", sName: "widget",
        nStartLine: 1, sParentKey: null, vaTag: [] }
    ]));
  try{
    const aDoc = a.aDom.window.document;
    aDoc.querySelector( '[role="tab"][data-kind="c"]' ).click();
    aDoc.querySelector( ".file-button" ).click();
    aDoc.querySelector( '[data-navigation-group="function-widget"]' ).click();

    expect( aDoc.querySelector( '#source-file [data-source-line="1"]' ))
      .not.toBeNull();
    expect( Array.from( aDoc.querySelectorAll(
      "#source-file h1,#source-file h2,#source-file h3,#source-file h4,#source-file h5,#source-file h6"
    )).filter(( eHeading ) => eHeading.id !== "source-title" )).toHaveLength( 0 );
    expect( aDoc.querySelector( "#source-view" ).scrollTop ).toBe( 40 );
  } finally{
    a.fClose();
  }
});

// @proves s-mj7kdq
/* {#ut-lj4ehy} */ test( "heading navigation scrolls the full Markdown source to its heading", () => {
  const a = fCreateBrowser( faData( "specs/widget.md",
    "# Widget\n\n## API\n\nDetails.\n", "s", [
      { sKey: "heading:widget", sType: "heading", sName: "Widget",
        nStartLine: 1, sParentKey: null, vaTag: [] },
      { sKey: "heading:api", sType: "heading", sName: "API",
        nStartLine: 3, sParentKey: "heading:widget", vaTag: [] }
    ]));
  try{
    const aDoc = a.aDom.window.document;
    aDoc.querySelector( '[role="tab"][data-kind="s"]' ).click();
    aDoc.querySelector( ".file-button" ).click();
    aDoc.querySelector( '[data-navigation-group="heading:api"]' ).click();

    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "specs/widget.md" );
    expect( aDoc.querySelector( "#source-file h2" ).textContent )
      .toBe( "API" );
    expect( aDoc.querySelector( '#source-file [data-source-line="3"]' ))
      .not.toBeNull();
    expect( aDoc.querySelector( "#source-view" ).scrollTop ).toBe( 40 );
  } finally{
    a.fClose();
  }
});
