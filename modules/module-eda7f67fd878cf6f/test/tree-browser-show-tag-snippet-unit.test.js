"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );
const { fRunBrowserScript, fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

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
  fRunBrowserSnippet(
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
  const aData = {
    vaNode: [{ id: "s:s-selected", sType: "s", sKey: "s-selected",
      sPath, sText: "first body line\nsecond body line", nLine: 2 }],
    vaEdge: [], vaModule: [], vsUnassignedSpec: [], vaModuleProposal: [],
    bHasModuleReport: true, sModuleReportStatus: "",
    vaSource: [{ sPath, sText, vaKind: [ "s" ], vaNavigationGroup: [],
      vaTag: [{ sNodeId: "s:s-selected", nStart: nSnippetStart,
        nEnd: nSnippetStart + 13, nSnippetStart, nSnippetEnd,
        sToken: "{#s-selected}" }] }]
  };
  const { aDom, fClose } = fRunBrowserScript( aData );
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( '#tab-s' ).click();
    aDoc.querySelector( '.file-button[data-file-path="' + sPath + '"]' ).click();
    aDoc.querySelector( ".tag-button" ).click();
    expect( aDoc.querySelector( "#source-title" )?.textContent ||
      aDoc.querySelector( "h2" )?.textContent ).toContain( "#s-selected" );
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( "first body line" );
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( "second body line" );
    expect( aDoc.querySelector( "#source-location" ).textContent )
      .toContain( sPath );

  }
  finally{ fClose(); }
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
  const vaLocationLink = Array.from(
    aHarness.eSourceLocation.querySelectorAll( "a" )
  );
  expect( vaLocationLink.map(( eLink ) => eLink.getAttribute( "href" )))
    .toEqual([ "#file=src%2Fexample.js", "#tag=src%2Fexample.js%237" ]);
  vaLocationLink[ 0 ].click();
  vaLocationLink[ 1 ].click();
  expect( aHarness.vaSelectFile ).toEqual([[ sPath, {
    bPushHistory: true, sNodeId: "im-abcdef12", vaBreadcrumb: [ "#m-root", "#s-current" ]
  }]]);
  expect( aHarness.vaSelectTag ).toEqual([[ aSource, aTag,
    { bPushHistory: true } ]]);

  const aOverrideTag = {
    sNodeId: "s:override", sToken: "#s-override", nEnd: 7,
    sSnippetText: "authoritative snippet text"
  };
  aHarness.fShowTagSnippet( sPath, aOverrideTag );
  expect( aHarness.vaRenderSnippet.at( -1 )).toEqual([
    sPath, "authoritative snippet text"
  ]);
  const vaOverrideLocationLink = Array.from(
    aHarness.eSourceLocation.querySelectorAll( "a" )
  );
  expect( vaOverrideLocationLink.map(( eLink ) => eLink.textContent )).toEqual([
    sPath, "L2-L3"
  ]);
  expect( vaOverrideLocationLink[ 0 ].getAttribute( "href" )).toBe(
    "#file=src%2Fexample.js"
  );
  expect( aHarness.vaRenderRelationships.at( -1 )).toEqual([ "s:override" ]);

  const aMissing = faHarness( new Map());
  aMissing.fShowTagSnippet( sPath, aTag );
  expect( aMissing.eSourceTitle.textContent ).toBe( "" );
  expect( aMissing.eSourceLocation.hidden ).toBe( true );
  expect( aMissing.vaRenderSnippet ).toEqual([]);
  expect( aMissing.vaRenderRelationships ).toEqual([]);
  aHarness.aDom.window.close();
  aMissing.aDom.window.close();
});
