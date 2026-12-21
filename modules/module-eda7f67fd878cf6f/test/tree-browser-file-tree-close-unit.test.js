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

const faHarness = () => {
  const aDom = new JSDOM(
    "<div id='left'><ul id='tree'><li><button class='file-button' "
      + "data-file-path='src/old.js'></button><ul class='file-tags'>"
      + "<li>previous file content</li></ul></li></ul></div>"
      + "<div id='tabs'></div>"
  );
  const document = aDom.window.document;
  const eLeftPane = document.querySelector( "#left" );
  const eFileTree = document.querySelector( "#tree" );
  const eFileTabs = document.querySelector( "#tabs" );
  const aContext = {
    module: { exports: null },
    Array,
    String,
    document,
    eLeftPane,
    eFileTree,
    eFileTabs,
    sActiveTab: "modules",
    sCurrentPath: null,
    sSelectedTagKey: null,
    sSelectedNavigationGroupKey: null,
    sSelected: null,
    sSelectedModuleId: null,
    sSelectedProposalId: null,
    sExpandedModuleId: null,
    asExpandedFile: new Set(),
    aExpandedFileView: null,
    aGraph: { vaSource: [], vaModule: [], vsUnassignedSpec: [] },
    maNode: new Map(),
    fApplyModuleTagColor: () => {},
    fColorDot: () => document.createElement( "span" ),
    fModuleName: ( aModule ) => aModule.name || aModule.id,
    fAppendModuleCategory: () => {},
    fAppendModuleFileGroups: () => {},
    fe: ( sTag, sText = null, sClass = "" ) => {
      const eElement = document.createElement( sTag );
      if( sText !== null ){ eElement.textContent = sText;}
      if( sClass ){ eElement.className = sClass;}
      return eElement;
    }
  };
  fRunBrowserSnippet( sFunction + "\nmodule.exports = fRenderFileTree;", aContext );
  return { aDom, aContext, eFileTree };
};

// @proves s-futoa8
/* {#ut-jlrhrd} */ test( "closing an expanded file keeps an inert rolling-up copy for animation", () => {
  const a = faHarness();
  try{
    const eOriginal = a.eFileTree.querySelector( ".file-tags" );
    const aMotion = { sClosingPath: "src/old.js" };
    a.aContext.module.exports( aMotion );

    expect( aMotion.eClosingTags ).not.toBe( eOriginal );
    expect( aMotion.eClosingTags.textContent ).toBe( "previous file content" );
    expect( aMotion.eClosingTags.classList.contains( "file-tags-rolling-up" )).toBe( true );
    expect( aMotion.eClosingTags.getAttribute( "aria-hidden" )).toBe( "true" );
    expect( aMotion.eClosingTags.inert ).toBe( true );
    expect( eOriginal.classList.contains( "file-tags-rolling-up" )).toBe( false );
    expect( eOriginal.hasAttribute( "aria-hidden" )).toBe( false );
  } finally{
    a.aDom.window.close();
  }
});

// @proves s-futoa8
/* {#ut-sdj7nk} */ test( "closing a cached expanded file uses a separate inert copy", () => {
  const a = faHarness();
  try{
    a.eFileTree.replaceChildren();
    const eCachedTags = a.aContext.document.createElement( "ul" );
    eCachedTags.className = "file-tags";
    eCachedTags.textContent = "cached file content";
    a.aContext.aExpandedFileView = {
      sPath: "src/old.js", eTags: eCachedTags
    };

    const aMotion = { sClosingPath: "src/old.js" };
    a.aContext.module.exports( aMotion );

    expect( aMotion.eClosingTags ).not.toBe( eCachedTags );
    expect( aMotion.eClosingTags.textContent ).toBe( "cached file content" );
    expect( aMotion.eClosingTags.classList.contains( "file-tags-rolling-up" )).toBe( true );
    expect( aMotion.eClosingTags.getAttribute( "aria-hidden" )).toBe( "true" );
    expect( aMotion.eClosingTags.inert ).toBe( true );
    expect( eCachedTags.classList.contains( "file-tags-rolling-up" )).toBe( false );
    expect( eCachedTags.hasAttribute( "aria-hidden" )).toBe( false );
  } finally{
    a.aDom.window.close();
  }
});

// @proves s-futoa8
/* {#ut-jxcfi0} */ test( "closing a file with no current or cached contents produces no animation copy", () => {
  const a = faHarness();
  try{
    const aMotion = { sClosingPath: "src/missing.js" };
    a.aContext.module.exports( aMotion );

    expect( aMotion.eClosingTags ).toBeNull();
  } finally{
    a.aDom.window.close();
  }
});
