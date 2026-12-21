"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "const fAppendArtifactLinks =" );
const nEnd = sBrowserScript.indexOf( "\n// @implements s-gq2i9j", nStart );
const sFunctions = sBrowserScript.slice( nStart, nEnd );

const faHarness = () => {
  const aDom = new JSDOM( "<!doctype html><html><body></body></html>" );
  const document = aDom.window.document;
  const vaSelectNode = [];
  const vaSelectFile = [];
  const aSource = { vaKind: [ "code" ] };
  const aContext = {
    module: { exports: null },
    document,
    sSelected: null,
    maSource: new Map([[ "src/example.js", aSource ]]),
    fe: ( sTag, sText = null, sClass = "" ) => {
      const eElement = document.createElement( sTag );
      if( sText !== null ){ eElement.textContent = sText;}
      if( sClass ){ eElement.className = sClass;}
      return eElement;
    },
    fApplyModuleTagColor: () => {},
    fSelectNode: ( ...vaArgument ) => vaSelectNode.push( vaArgument ),
    fSelectFile: ( ...vaArgument ) => vaSelectFile.push( vaArgument )
  };
  fRunBrowserSnippet(
    sFunctions + "\nmodule.exports = { fAppendArtifactLinks, fAppendFileLinks };",
    aContext
  );
  return { aDom, aContext, vaSelectNode, vaSelectFile, aSource };
};

// @proves s-nhjd7w
/* {#ut-47n92w} */ test( "proposed artifact and file links select their targets with history", () => {
  const a = faHarness();
  try{
    const eArtifactParent = a.aDom.window.document.createElement( "div" );
    a.aContext.module.exports.fAppendArtifactLinks(
      eArtifactParent, [ "s-aaaaaa" ], "s"
    );
    const eArtifactLink = eArtifactParent.querySelector( "button" );
    expect( eArtifactLink.textContent ).toBe( "#s-aaaaaa" );
    eArtifactLink.click();
    expect( a.vaSelectNode ).toHaveLength( 1 );
    expect( a.vaSelectNode[ 0 ] ).toEqual([
      "s:s-aaaaaa", { bPushHistory: true }
    ]);

    a.aContext.sSelected = "s:s-bbbbbb";
    const eCurrentArtifactParent = a.aDom.window.document.createElement( "div" );
    a.aContext.module.exports.fAppendArtifactLinks(
      eCurrentArtifactParent, [ "s-bbbbbb" ], "s"
    );
    const eCurrentArtifact = eCurrentArtifactParent.querySelector( "span" );
    expect( eCurrentArtifact.textContent ).toBe( "#s-bbbbbb" );
    expect( eCurrentArtifact.getAttribute( "aria-current" )).toBe( "page" );
    expect( eCurrentArtifactParent.querySelector( "button" )).toBeNull();
    eCurrentArtifact.click();
    expect( a.vaSelectNode ).toHaveLength( 1 );

    const eFileParent = a.aDom.window.document.createElement( "div" );
    a.aContext.module.exports.fAppendFileLinks(
      eFileParent, [ "src/example.js" ]
    );
    const eFileLink = eFileParent.querySelector( "button" );
    expect( eFileLink.textContent ).toBe( "src/example.js" );
    eFileLink.click();
    expect( a.vaSelectFile ).toHaveLength( 1 );
    expect( a.vaSelectFile[ 0 ] ).toEqual([
      "src/example.js", {
        bPushHistory: true, sTab: "code"
      }
    ]);
  } finally{
    a.aDom.window.close();
  }
});
