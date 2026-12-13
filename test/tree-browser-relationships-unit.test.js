"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowser = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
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
    fApplyModuleTagColor: () => {},
    fSelectNode: ( ...vaArg ) => vaSelected.push( vaArg )
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fRenderTagRelationships;", aContext );
  return { aDom, eRelations, eList, vaSelected,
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
        { sFrom: aIntegration.id, sTo: aSpec.id, sRelation: "proves" }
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
  aDom.window.close();
});
