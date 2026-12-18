"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "function fShowTagSnippet(" );
const nEnd = sBrowserScript.indexOf( "\n}", nStart ) + 2;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = ( maSource ) => {
  const aDom = new JSDOM( "<!doctype html><title>tree</title>" );
  const document = aDom.window.document;
  const eSourceTitle = document.createElement( "h1" );
  const eSourceLocation = document.createElement( "div" );
  const eSourceEmpty = document.createElement( "div" );
  const eSourceFile = document.createElement( "div" );
  eSourceLocation.hidden = true;
  eSourceEmpty.hidden = false;
  eSourceFile.hidden = true;
  const vaRenderSnippet = [];
  const vaRenderRelationships = [];
  const vaSelectFile = [];
  const vaSelectTag = [];
  const aContext = {
    module: { exports: null },
    maSource,
    document,
    eSourceTitle,
    eSourceLocation,
    eSourceEmpty,
    eSourceFile,
    vaBreadcrumb: [ "#m-root", "#s-current" ],
    fe( sTag, sText ){
      const eElement = document.createElement( sTag );
      eElement.textContent = sText;
      return eElement;
    },
    fsTagKey: ( sPath, aTag ) => sPath + "#" + aTag.nStart,
    fsTreeTagDisplay: ( aTag ) => "#" + aTag.sNodeId,
    fSelectFile: ( ...vaArgs ) => vaSelectFile.push( vaArgs ),
    fSelectTag: ( ...vaArgs ) => vaSelectTag.push( vaArgs ),
    fRenderSelectedSnippet: ( ...vaArgs ) => vaRenderSnippet.push( vaArgs ),
    fRenderTagRelationships: ( ...vaArgs ) => vaRenderRelationships.push( vaArgs )
  };
  vm.runInNewContext(
    sFunction + "\nmodule.exports = fShowTagSnippet;", aContext
  );
  return {
    aDom, document, fShowTagSnippet: aContext.module.exports,
    eSourceTitle, eSourceLocation, eSourceEmpty, eSourceFile,
    vaRenderSnippet, vaRenderRelationships, vaSelectFile, vaSelectTag,
    vaBreadcrumb: aContext.vaBreadcrumb
  };
};

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @proves s-fnp72m
/* {#ut-2xxmqo} */ test( "renders a tag snippet with file and source-range links", () => {
  const sPath = "specs/example.md";
  const sText = "heading\n{#s-selected} first body line\nsecond body line\nnext tag\n";
  const nSnippetStart = sText.indexOf( "{#s-selected}" );
  const nSnippetEnd = sText.indexOf( "\nnext tag" );
  const aSource = { sPath, sText };
  const aTag = {
    sNodeId: "s-selected", nStart: nSnippetStart,
    nSnippetStart, nSnippetEnd, sSnippetText: "formatted selected snippet"
  };
  const aHarness = faHarness( new Map([[ sPath, aSource ]]) );

  aHarness.fShowTagSnippet( sPath, aTag );

  expect( aHarness.eSourceTitle.textContent ).toBe( "#s-selected" );
  expect( aHarness.eSourceLocation.hidden ).toBe( false );
  expect( aHarness.eSourceEmpty.hidden ).toBe( true );
  expect( aHarness.eSourceFile.hidden ).toBe( false );
  expect( aHarness.vaRenderSnippet ).toEqual([
    [ sPath, "formatted selected snippet" ]
  ]);
  expect( aHarness.vaRenderRelationships ).toEqual([[ "s-selected" ]]);

  const [ eFileLink, eLineLink ] = aHarness.eSourceLocation.children;
  expect( eFileLink.textContent ).toBe( sPath );
  expect( eFileLink.getAttribute( "href" )).toBe( "#file=specs%2Fexample.md" );
  expect( eFileLink.getAttribute( "aria-label" )).toBe(
    "Open full source file " + sPath
  );
  expect( eLineLink.textContent ).toBe( "L2-L3" );
  expect( eLineLink.getAttribute( "href" )).toBe(
    "#tag=" + encodeURIComponent( sPath + "#" + aTag.nStart )
  );

  eFileLink.click();
  expect( aHarness.vaSelectFile ).toHaveLength( 1 );
  expect( aHarness.vaSelectFile[ 0 ]).toEqual([ sPath, {
    bPushHistory: true,
    sNodeId: "s-selected",
    vaBreadcrumb: [ "#m-root", "#s-current" ]
  }]);
  expect( aHarness.vaSelectFile[ 0 ][ 1 ].vaBreadcrumb )
    .not.toBe( aHarness.vaBreadcrumb );

  eLineLink.click();
  expect( aHarness.vaSelectTag ).toEqual([
    [ aSource, aTag, { bPushHistory: true } ]
  ]);
  aHarness.aDom.window.close();
});

// @proves s-fnp72m
/* {#ut-tlvpq0} */ test( "falls back to the selected source slice and ignores a missing source", () => {
  const sPath = "src/example.js";
  const sText = "before\n  selected code  \nafter\n";
  const aSource = { sPath, sText };
  const aTag = {
    sNodeId: "im-abcdef12", nStart: 7,
    nSnippetStart: 7, nSnippetEnd: sText.indexOf( "\nafter" )
  };
  const aHarness = faHarness( new Map([[ sPath, aSource ]]) );

  aHarness.fShowTagSnippet( sPath, aTag );
  expect( aHarness.vaRenderSnippet ).toEqual([[ sPath, "selected code" ]]);
  expect( aHarness.eSourceTitle.textContent ).toBe( "#im-abcdef12" );

  const aMissing = faHarness( new Map());
  aMissing.fShowTagSnippet( sPath, aTag );
  expect( aMissing.eSourceTitle.textContent ).toBe( "" );
  expect( aMissing.eSourceLocation.hidden ).toBe( true );
  expect( aMissing.vaRenderSnippet ).toEqual([]);
  expect( aMissing.vaRenderRelationships ).toEqual([]);
  aHarness.aDom.window.close();
  aMissing.aDom.window.close();
});
