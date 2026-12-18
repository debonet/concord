// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf(
  "const fAnimateFileTransition = ( aMotion ) => {"
);
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = ( bReducedMotion ) => {
  const aDom = new JSDOM( "<!doctype html><html><body></body></html>" );
  const vaAnimation = [];
  const vaFrame = [];
  const eLeftPane = aDom.window.document.createElement( "div" );
  eLeftPane.scrollTop = 20;
  const aContext = {
    module: { exports: null },
    Element: aDom.window.Element,
    window: aDom.window,
    eLeftPane,
    nFileMotionId: 0,
    vaFileAnimations: [],
    vaFileMotionNodes: [],
    fCancelFileTransition(){
      aContext.nFileMotionId++;
      aContext.vaFileAnimations = [];
      aContext.vaFileMotionNodes = [];
    }
  };
  aDom.window.matchMedia = () => ({ matches: bReducedMotion });
  aDom.window.requestAnimationFrame = ( fCallback ) => {
    vaFrame.push( fCallback );
    return vaFrame.length;
  };
  aDom.window.Element.prototype.animate = function( vaKeyframe, aOptions ){
    const aRecord = {
      eElement: this, vaKeyframe, aOptions, playState: "running"
    };
    vaAnimation.push( aRecord );
    return aRecord;
  };
  vm.runInNewContext(
    sFunction + "\nmodule.exports = fAnimateFileTransition;", aContext
  );
  return { aDom, aContext, vaAnimation, vaFrame, eLeftPane,
    fAnimateFileTransition: aContext.module.exports };
};

// @proves s-futoa8
// @proves s-pcwu6w
/* {#ut-v8dgrd} */ test( "file transitions roll both lists, preserve the clicked row, and honor reduced motion", () => {
  const a = faHarness( false );
  const document = a.aDom.window.document;
  const eClosing = document.createElement( "div" );
  const eOpening = document.createElement( "div" );
  document.body.append( eClosing, eOpening );
  eClosing.getBoundingClientRect = () => ({ height: 80 });
  Object.defineProperty( eOpening, "scrollHeight", { value: 120 });
  const eAnchor = {
    getBoundingClientRect: () => ({
      top: 115 - ( a.eLeftPane.scrollTop - 20 )
    })
  };

  a.fAnimateFileTransition({
    eClosingTags: eClosing,
    eOpeningTags: eOpening,
    eAnchor,
    nAnchorTop: 100
  });

  expect( a.vaAnimation ).toHaveLength( 2 );
  expect( a.vaAnimation[ 0 ].eElement ).toBe( eClosing );
  expect( a.vaAnimation[ 0 ].vaKeyframe ).toEqual([
    { height: "80px", opacity: 1 }, { height: "0px", opacity: 0 }
  ]);
  expect( a.vaAnimation[ 0 ].aOptions ).toEqual({
    duration: 180, easing: "ease-in", fill: "forwards"
  });
  expect( a.vaAnimation[ 1 ].eElement ).toBe( eOpening );
  expect( a.vaAnimation[ 1 ].vaKeyframe ).toEqual([
    { height: "0px", opacity: 0 }, { height: "120px", opacity: 1 }
  ]);
  expect( a.vaAnimation[ 1 ].aOptions ).toEqual({
    duration: 180, easing: "ease-out", fill: "forwards"
  });
  expect( eClosing.style.overflow ).toBe( "hidden" );
  expect( eOpening.style.height ).toBe( "0px" );
  expect( eOpening.classList.contains( "file-tags-rolling-down" )).toBe( true );
  expect( a.eLeftPane.scrollTop ).toBe( 35 );
  expect( a.vaFrame ).toHaveLength( 1 );

  a.vaAnimation.forEach(( aRecord ) => { aRecord.playState = "finished"; });
  a.vaFrame.shift()();
  expect( eClosing.isConnected ).toBe( false );
  expect( eOpening.style.height ).toBe( "" );
  expect( eOpening.style.overflow ).toBe( "" );
  expect( eOpening.style.opacity ).toBe( "" );
  expect( eOpening.classList.contains( "file-tags-rolling-down" )).toBe( false );
  expect( a.aContext.vaFileAnimations ).toEqual([]);
  expect( a.aContext.vaFileMotionNodes ).toEqual([]);
  a.aDom.window.close();

  const aReduced = faHarness( true );
  const eReducedClosing = aReduced.aDom.window.document.createElement( "div" );
  const eReducedOpening = aReduced.aDom.window.document.createElement( "div" );
  aReduced.aDom.window.document.body.append( eReducedClosing, eReducedOpening );
  aReduced.fAnimateFileTransition({
    eClosingTags: eReducedClosing, eOpeningTags: eReducedOpening
  });
  expect( aReduced.vaAnimation ).toHaveLength( 0 );
  expect( eReducedClosing.isConnected ).toBe( false );
  expect( eReducedOpening.isConnected ).toBe( true );
  expect( eReducedOpening.style.cssText ).toBe( "" );
  expect( aReduced.vaFrame ).toHaveLength( 0 );
  aReduced.aDom.window.close();
});
