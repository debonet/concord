"use strict";

const assert = require( "assert" );
const { JSDOM } = require( "jsdom" );
const { fsTreePage } = require( "../scripts/tree.js" );

const faData = () => ({
  vaNode: [
    { id: "s:s-alpha", sType: "s", sKey: "s-alpha", sPath: "specs/alpha.md" }
  ],
  vaEdge: [],
  vaModule: [{
    id: "module-alpha", name: "Alpha", color: "hsl(0 0% 40%)",
    specification_ids: [ "s-alpha" ], files: [], implementation_groups: []
  }],
  vsUnassignedSpec: [],
  vaModuleProposal: [],
  bHasModuleReport: true,
  sModuleReportStatus: "",
  vaSource: [{
    sPath: "specs/alpha.md",
    sText: "# Alpha\n* {#s-alpha} Alpha behavior.\n",
    vaKind: [ "s" ],
    vaTag: [{ sNodeId: "s:s-alpha", nStart: 9, nEnd: 19,
      nSnippetStart: 0, nSnippetEnd: 39, sToken: "{#s-alpha}",
      bPseudo: false, sNavigationGroupKey: null }],
    vaNavigationGroup: []
  }]
});

const fCreateBrowser = () => {
  const vaAnimation = [];
  const vaFrame = [];
  const aDom = new JSDOM( fsTreePage( faData()), {
    runScripts: "dangerously",
    beforeParse( aWindow ){
      aWindow.matchMedia = () => ({ matches: false });
      aWindow.requestAnimationFrame = ( fCallback ) => {
        vaFrame.push( fCallback );
        return vaFrame.length;
      };
      aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
        return { top: 0, bottom: 100, height: 100 };
      };
      aWindow.Element.prototype.animate = function( vaKeyframe, aOptions ){
        const aAnimation = {
          eElement: this, vaKeyframe, aOptions, playState: "running",
          bCancelled: false,
          cancel(){ this.bCancelled = true; this.playState = "idle"; }
        };
        vaAnimation.push( aAnimation );
        return aAnimation;
      };
    }
  });
  return {
    aDom,
    vaAnimation,
    fFinishAnimations(){
      vaAnimation.forEach(( aAnimation ) => {
        aAnimation.playState = "finished";
      });
      vaFrame.splice( 0 ).forEach(( fCallback ) => fCallback());
    }
  };
};

// @proves s-2jgq1p
/* {#ut-f8d3xq} */ test( "completed module opening releases its fixed-height animation before nested expansion", () => {
  const { aDom, vaAnimation, fFinishAnimations } = fCreateBrowser();
  const aDoc = aDom.window.document;
  const fModule = () => aDoc.querySelector(
    '.module-entry[data-module-id="module-alpha"]'
  );
  fModule().querySelector( ".module-button" ).click();
  const eModule = fModule();
  const eMembers = eModule.querySelector( ".module-members" );
  assert.strictEqual( eMembers.style.height, "0px",
    "the roll-down begins from a constrained height" );
  fFinishAnimations();
  assert.ok( vaAnimation[ 0 ].bCancelled,
    "the finished fill effect is cancelled" );
  assert.strictEqual( eMembers.style.height, "",
    "the module list returns to natural height" );
  const eSpecs = eModule.querySelector(
    '.module-artifact-category[data-module-kind="s"]'
  );
  eSpecs.querySelector( "summary" ).click();
  assert.strictEqual( eSpecs.open, true,
    "the nested category expands after the module roll-down" );
  assert.strictEqual( eMembers.style.height, "",
    "nested content is not constrained by a stale animation height" );
  aDom.window.close();
});
