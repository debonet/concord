"use strict";

const assert = require( "assert" );
const { JSDOM } = require( "jsdom" );
const { fsTreePage } = require( "../scripts/tree.js" );

const faData = () => ({
  vaNode: [
    { id: "s:s-alpha", sType: "s", sKey: "s-alpha", sPath: "specs/alpha.md" },
    { id: "tu:ut-alpha", sType: "tu", sKey: "ut-alpha",
      sPath: "test/alpha.test.js", nLine: 4 },
    { id: "impl:#im-alpha", sType: "impl", sKey: "#im-alpha",
      sPath: "src/alpha.js", nLine: 1 },
    { id: "s:s-beta", sType: "s", sKey: "s-beta", sPath: "specs/beta.md" }
  ],
  vaEdge: [],
  vaModule: [{
    id: "module-alpha", name: "Alpha", color: "hsl(0 0% 40%)",
    specification_ids: [ "s-alpha" ], files: [ "src/alpha.js" ],
    implementation_groups: [{ path: "src/alpha.js",
      implementation_id: "#im-alpha", specification_ids: [ "s-alpha" ],
      test_unit_ids: [ "#ut-alpha" ], integration_test_unit_ids: [],
      test_paths: [ "test/alpha.test.js" ] }]
  }, {
    id: "module-beta", name: "Beta", color: "hsl(120 58% 43%)",
    specification_ids: [ "s-beta" ], files: [], implementation_groups: []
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

const fCreateBrowser = ( bReducedMotion ) => {
  const vaAnimation = [];
  const vaFrame = [];
  const aDom = new JSDOM( fsTreePage( faData()), {
    runScripts: "dangerously",
    beforeParse( aWindow ){
      aWindow.matchMedia = () => ({ matches: bReducedMotion });
      aWindow.requestAnimationFrame = ( fCallback ) => {
        vaFrame.push( fCallback );
        return vaFrame.length;
      };
      aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
        if( this.matches( ".module-members" )){
          return { top: 40, bottom: 140, height: 100 };
        }
        if( this.matches( ".module-button" )){
          return { top: 40, bottom: 80, height: 40 };
        }
        return { top: 0, bottom: 40, height: 40 };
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
    aDom, vaAnimation,
    fFinishAnimations(){
      vaAnimation.forEach(( aAnimation ) => { aAnimation.playState = "finished"; });
      vaFrame.splice( 0 ).forEach(( fCallback ) => fCallback());
    }
  };
};

// @proves s-lbkj7p
// @proves s-0adtt0
// @proves s-9d551b
// @proves s-l8m4q2
// @proves s-qwagh7
// @proves s-lejmom
// @proves s-3o62g4
// @proves s-34hjvj
/* {#it-abcze2} */ test( "module rows toggle one list at a time with roll animation and reduced-motion support", () => {
  const { aDom, vaAnimation, fFinishAnimations } = fCreateBrowser( false );
  const aDoc = aDom.window.document;
  const eLeftPane = aDoc.querySelector( "#left-pane" );
  eLeftPane.scrollTop = 25;
  const fModule = ( sId ) => aDoc.querySelector(
    `.module-entry[data-module-id="${sId}"]`
  );
  const fButton = ( sId ) => fModule( sId ).querySelector( ".module-button" );

  assert.strictEqual( fButton( "module-alpha" ).getAttribute( "aria-expanded" ), "false" );
  assert.strictEqual( fButton( "module-beta" ).getAttribute( "aria-expanded" ), "false" );
  fButton( "module-alpha" ).click();
  assert.strictEqual( fButton( "module-alpha" ).getAttribute( "aria-expanded" ), "true" );
  assert.ok( fModule( "module-alpha" ).querySelector( ".module-members" ));
  const eExpanded = fModule( "module-alpha" );
  expect( Array.from( eExpanded.querySelectorAll( ".module-artifact-category" ))
    .map(( eGroup ) => eGroup.dataset.moduleKind )).toEqual([ "s", "t", "c" ]);
  expect( eExpanded.textContent ).toContain( "#s-alpha" );
  expect( eExpanded.textContent ).toContain( "test/alpha.test.js" );
  expect( eExpanded.textContent ).toContain( "#ut-alpha" );
  expect( eExpanded.textContent ).toContain( "src/alpha.js" );
  expect( eExpanded.textContent ).toContain( "#im-alpha" );
  eExpanded.querySelector(
    '.module-artifact-category[data-module-kind="s"] button'
  ).click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "#s-alpha" );
  assert.ok( fModule( "module-alpha" ).querySelector(
    '.module-artifact-category[data-module-kind="s"] [aria-current="page"]'
  ), "the selected spec is highlighted in its module entry" );
  const vaCategory = Array.from(
    fModule( "module-alpha" ).querySelectorAll( ".module-artifact-category" )
  );
  assert.ok( vaCategory.every(( eCategory ) => !eCategory.open ),
    "the three category groups start collapsed" );
  for( const [ nCategory, eCategory ] of vaCategory.entries() ){
    eCategory.querySelector( "summary" ).click();
    expect( vaCategory.map(( aItem ) => aItem.open )).toEqual(
      vaCategory.map(( aItem, nIndex ) => nIndex === nCategory )
    );
    assert.strictEqual( fButton( "module-alpha" ).getAttribute( "aria-current" ),
      "true", "collapsing an artifact group keeps the selected module" );
    assert.ok( fModule( "module-alpha" ).querySelector(
      '.module-artifact-category[data-module-kind="s"] [aria-current="page"]'
    ), "collapsing an artifact group keeps the current tree selection" );
    eCategory.querySelector( "summary" ).click();
    expect( vaCategory.every(( aItem ) => !aItem.open )).toBe( true );
  }
  assert.strictEqual( eLeftPane.scrollTop, 25, "the activated row keeps its viewport position" );
  assert.ok( vaAnimation.some(( aAnimation ) => (
    aAnimation.eElement.classList.contains( "file-tags-rolling-down" )
      && aAnimation.vaKeyframe[ 0 ].height === "0px"
      && aAnimation.vaKeyframe[ 1 ].height === "100px"
  )), "opening rolls the specification list down" );
  fFinishAnimations();
  assert.ok( vaAnimation.every(( aAnimation ) => aAnimation.bCancelled ),
    "completed animations release their fill effect so later expansions can grow" );
  assert.strictEqual( fModule( "module-alpha" ).querySelector(
    ".module-members"
  ).style.height, "", "the expanded module has no fixed inline height" );

  const nBeforeSwitch = vaAnimation.length;
  fButton( "module-beta" ).click();
  assert.strictEqual( fButton( "module-alpha" ).getAttribute( "aria-expanded" ), "false" );
  assert.strictEqual( fButton( "module-beta" ).getAttribute( "aria-expanded" ), "true" );
  fFinishAnimations();
  assert.strictEqual( fModule( "module-alpha" ).querySelector( ".module-members" ), null );
  assert.ok( fModule( "module-beta" ).querySelector( ".module-members" ));
  assert.ok( vaAnimation.slice( nBeforeSwitch ).some(( aAnimation ) => (
    aAnimation.eElement.classList.contains( "file-tags-rolling-up" )
      && aAnimation.vaKeyframe[ 0 ].height === "100px"
      && aAnimation.vaKeyframe[ 1 ].height === "0px"
  )), "switching modules rolls the old list up" );

  fButton( "module-beta" ).click();
  assert.strictEqual( fButton( "module-beta" ).getAttribute( "aria-expanded" ), "false" );
  fFinishAnimations();
  assert.strictEqual( fModule( "module-beta" ).querySelector( ".module-members" ), null );
  aDom.window.close();

  const aReduced = fCreateBrowser( true );
  const aReducedDoc = aReduced.aDom.window.document;
  aReducedDoc.querySelector(
    '.module-button[data-module-id="module-alpha"]'
  ).click();
  assert.strictEqual(
    aReducedDoc.querySelector(
      '.module-button[data-module-id="module-alpha"]'
    ).getAttribute( "aria-expanded" ),
    "true"
  );
  assert.strictEqual( aReduced.vaAnimation.length, 0,
    "reduced motion expands without starting an animation" );
  aReduced.aDom.window.close();
});
