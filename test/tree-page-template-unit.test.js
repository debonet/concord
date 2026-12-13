"use strict";

const assert = require( "assert" );
const { JSDOM } = require( "jsdom" );
const { fsTreePage } = require( "../scripts/tree.js" );

// @proves s-g26vpi
// @proves s-56duwf
// @proves s-492yro
// @proves s-n2fi4h
// @proves s-kwgrcr
// @proves s-atjqwb
/* {#ut-dkr9ju} */ test( "tree page template keeps its panes independent and starts with accessible empty content", () => {
  const aDom = new JSDOM( fsTreePage({ bHasModuleReport: false }));
  const aDoc = aDom.window.document;
  const eNav = aDoc.querySelector( "nav" );
  const eDetail = aDoc.querySelector( ".detail" );
  const eTabList = aDoc.querySelector( '[role="tablist"]' );

  const eStyle = aDoc.querySelector( "style" );
  const eBrowserScript = aDoc.querySelector( "script:not([type='application/json'])" );
  assert.ok( eBrowserScript );
  assert.match( eBrowserScript.textContent, /fRenderFileTree\(\);/ );
  assert.doesNotMatch( eBrowserScript.textContent, /__TREE_BROWSER_SCRIPT__/ );
  assert.match( eStyle.textContent,
    /nav,\.detail\s*\{[^}]*min-height:0; overflow:auto;/ );
  assert.match( eStyle.textContent,
    /#source-view\s*\{[^}]*min-width:0; overflow:auto;/ );
  assert.match( eStyle.textContent,
    /\.module-artifact-grid\s*\{[^}]*display:grid;[^}]*repeat\(auto-fit,minmax\(7rem,1fr\)\)/ );
  const vaSelectionRules = Array.from( eStyle.sheet.cssRules ).filter(( aRule ) => (
    aRule.selectorText?.includes( '.tag-button[aria-current="page"]' )
  ));
  assert.ok( vaSelectionRules.length > 0 );
  for( const aRule of vaSelectionRules ){
    for( const sProperty of [ "height", "line-height", "padding", "margin",
      "border-width", "font-size" ] ){
      assert.strictEqual( aRule.style.getPropertyValue( sProperty ), "", sProperty );
    }
  }

  assert.strictEqual( eNav.getAttribute( "aria-label" ), "Concord files" );
  assert.strictEqual( eTabList.getAttribute( "aria-label" ), "Concord tree view" );
  assert.ok( Array.from( eTabList.querySelectorAll( '[role="tab"]' )).every(( eTab ) => (
    eTab.tagName === "BUTTON" && eTab.textContent.trim() !== ""
  )));
  expect( Array.from( eTabList.querySelectorAll( '[role="tab"]' ), ( eTab ) => (
    eTab.textContent.trim()
  ))).toEqual([ "Modules", "Motives", "Specs", "Guidance", "Tests", "Code" ]);

  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "Choose a file" );
  assert.strictEqual( aDoc.querySelector( "#source-location" ).hidden, true );
  assert.strictEqual( aDoc.querySelector( "#source-file" ).hidden, true );
  assert.strictEqual( aDoc.querySelector( "#source-view a" ), null );
  assert.match( aDoc.querySelector( "#source-empty" ).textContent, /Select a file/ );
  aDom.window.close();
});
