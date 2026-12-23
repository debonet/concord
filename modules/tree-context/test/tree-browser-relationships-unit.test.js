"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowser = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowser.indexOf( "function fRenderTagRelationships( sSelectedId ){" );
const nEnd = sBrowser.indexOf( "\n}", nStart ) + 2;
const sFunction = sBrowser.slice( nStart, nEnd );

const faHarness = ( vaNode, vaEdge ) => {
  const aDom = new JSDOM(
    "<section id='relations' hidden><ul id='targets'></ul></section>"
  );
  const eRelations = aDom.window.document.getElementById( "relations" );
  const eList = aDom.window.document.getElementById( "targets" );
  const vaSelected = [];
  const vaColored = [];
  const aContext = {
    module: { exports: null },
    document: aDom.window.document,
    eNodeRelations: eRelations,
    eNodeRelationsList: eList,
    aGraph: { vaEdge },
    maNode: new Map( vaNode.map(( aNode ) => [ aNode.id, aNode ])),
    asRelationLabel: {
      implements: [ "implemented-from", "implemented-by" ],
      proves: [ "proof-of", "proved-by" ]
    },
    fe: ( sTag, sText, sClass = "" ) => {
      const eNode = aDom.window.document.createElement( sTag );
      if( sText !== null ){ eNode.textContent = sText; }
      if( sClass ){ eNode.className = sClass; }
      return eNode;
    },
    fsNodeTagLabel: ( aNode ) => aNode.sKey,
    fApplyModuleTagColor: ( ...vaArgs ) => vaColored.push( vaArgs ),
    fSelectNode: ( ...vaArg ) => vaSelected.push( vaArg )
  };
  fRunBrowserSnippet( sFunction + "\nmodule.exports = fRenderTagRelationships;", aContext );
  return { aDom, eRelations, eList, vaSelected, vaColored,
    fRenderTagRelationships: aContext.module.exports };
};

// @proves s-i9jl91
// @proves s-21fca6
/* {#ut-gp3o0l} */ test( "relationship rendering links implementation and test-unit tags directly", () => {
  const aSpec = { id: "s:s-one", sType: "s", sKey: "#s-one" };
  const aImplementation = {
    id: "impl:#im-a1b2c3d4", sType: "impl", sKey: "#im-a1b2c3d4"
  };
  const aUnit = { id: "tu:ut-a1b2c3", sType: "tu", sKey: "#ut-a1b2c3" };
  const aIntegration = { id: "tu:it-d4c3b2", sType: "tu", sKey: "#it-d4c3b2" };
  const { aDom, eRelations, eList, vaSelected, fRenderTagRelationships } =
    faHarness(
      [ aSpec, aImplementation, aUnit, aIntegration ],
      [
        { sFrom: aImplementation.id, sTo: aSpec.id, sRelation: "implements" },
        { sFrom: aUnit.id, sTo: aSpec.id, sRelation: "proves" },
        { sFrom: aIntegration.id, sTo: aSpec.id, sRelation: "proves" },
        { sFrom: aUnit.id, sTo: aIntegration.id, sRelation: "guards" }
      ]
    );

  fRenderTagRelationships( aSpec.id );

  assert.strictEqual( eRelations.hidden, false );
  const sText = eList.textContent;
  assert.ok( sText.includes( "implemented-by: #im-a1b2c3d4" ));
  assert.ok( sText.includes( "proved-by:" ));
  assert.ok( sText.includes( "#ut-a1b2c3" ));
  assert.ok( sText.includes( "#it-d4c3b2" ));
  assert.doesNotMatch( sText, /#pf-|test\/.*:L\d/ );
  const vaLink = Array.from( eList.querySelectorAll( "a" ));
  assert.deepStrictEqual(
    vaLink.map(( eLink ) => eLink.textContent),
    [ "#im-a1b2c3d4", "#ut-a1b2c3", "#it-d4c3b2" ]
  );
  vaLink[ 1 ].click();
  assert.strictEqual( vaSelected.length, 1 );
  assert.strictEqual( vaSelected[ 0 ][ 0 ], aUnit.id );
  assert.deepStrictEqual( JSON.parse( JSON.stringify( vaSelected[ 0 ][ 1 ])), {
    bPushHistory: true
  });

  fRenderTagRelationships( "missing-node" );
  assert.strictEqual( eRelations.hidden, true );
  assert.strictEqual( eList.childElementCount, 0 );

  // Ignore graph edges that do not touch the selected node. If malformed
  // input does contain a self-edge, render the current item as a label rather
  // than linking back to itself.
  const aSelf = faHarness([ aSpec ], [
    { sFrom: aSpec.id, sTo: aSpec.id, sRelation: "includes" }
  ]);
  aSelf.fRenderTagRelationships( aSpec.id );
  assert.strictEqual( aSelf.eList.querySelector( '[aria-current="page"]' )
    .textContent, aSpec.sKey );
  assert.strictEqual( aSelf.eList.querySelector( "a" ), null );
  aSelf.aDom.window.close();
  aDom.window.close();
});

// @proves s-21fca6
/* {#ut-3xvjbl} */ test( "the selected relationship target is a colored current label beside navigable targets", () => {
  const aSelected = { id: "s:s-current", sType: "s", sKey: "#s-current" };
  const aOther = { id: "s:s-other", sType: "s", sKey: "#s-other" };
  const { aDom, eList, vaSelected, vaColored, fRenderTagRelationships } =
    faHarness([ aSelected, aOther ], [
      { sFrom: aSelected.id, sTo: aSelected.id, sRelation: "includes" },
      { sFrom: aSelected.id, sTo: aOther.id, sRelation: "includes" }
    ]);

  fRenderTagRelationships( aSelected.id );

  const eCurrent = eList.querySelector( '[aria-current="page"]' );
  const eOther = Array.from( eList.querySelectorAll( "a" )).find(
    ( eLink ) => eLink.textContent === aOther.sKey
  );
  assert.ok( eCurrent );
  assert.strictEqual( eCurrent.tagName, "SPAN" );
  assert.strictEqual( eCurrent.textContent, aSelected.sKey );
  assert.strictEqual( eCurrent.hasAttribute( "href" ), false );
  assert.ok( eOther );
  assert.strictEqual( eOther.getAttribute( "href" ), "#node=s%3As-other" );
  assert.deepStrictEqual( vaColored, [
    [ eCurrent, aSelected.id ], [ eOther, aOther.id ]
  ]);

  eOther.click();
  assert.strictEqual( vaSelected.length, 1 );
  assert.strictEqual( vaSelected[ 0 ][ 0 ], aOther.id );
  aDom.window.close();
});
