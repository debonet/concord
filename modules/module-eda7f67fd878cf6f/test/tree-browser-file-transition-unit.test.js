// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
"use strict";

const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

const faData = () => ({
  vaNode: [],
  vaEdge: [],
  vaModule: [],
  vsUnassignedSpec: [],
  vaModuleProposal: [],
  bHasModuleReport: true,
  sModuleReportStatus: "",
  vaSource: [ "src/first.js", "src/second.js" ].map(( sPath ) => ({
    sPath,
    sText: "export const value = 1;\n",
    vaKind: [ "c" ],
    vaTag: [],
    vaNavigationGroup: []
  }))
});

const fCreateBrowser = ({ bReducedMotion = false, bNoMatchMedia = false,
  bNoAnimate = false } = {}) => {
  const vaAnimation = [];
  const vaFrame = [];
  let nLayoutShift = 0;
  const { aDom, fClose } = fRunBrowserScript( faData(), {
    fBeforeLoad( aWindow ){
      const ePane = aWindow.document.querySelector( "#left-pane" );
      if( !bNoMatchMedia ){
        aWindow.matchMedia = () => ({ matches: bReducedMotion });
      }
      aWindow.requestAnimationFrame = ( fCallback ) => {
        vaFrame.push( fCallback );
        return vaFrame.length;
      };
      aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
        if( this.matches( ".file-tags" )){
          return { top: 48, bottom: 128, height: 80 };
        }
        if( this.matches( ".file-button" )){
          const nTop = 40 + nLayoutShift - ePane.scrollTop;
          return { top: nTop, bottom: nTop + 32, height: 32 };
        }
        return { top: 0, bottom: 32, height: 32 };
      };
      if( !bNoAnimate ){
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
    }
  });
  return {
    aDom, fClose, vaAnimation,
    fRunAnimationFrame(){
      vaFrame.splice( 0 ).forEach(( fCallback ) => fCallback());
    },
    fFinishAnimations(){
      nLayoutShift += 10;
      vaAnimation.forEach(( aAnimation ) => { aAnimation.playState = "finished"; });
      while( vaFrame.length ){
        vaFrame.splice( 0 ).forEach(( fCallback ) => fCallback());
      }
    }
  };
};

// @proves s-futoa8
// @proves s-pcwu6w
/* {#ut-dvye3w} */ test( "switching files animates both lists and releases transition styles", () => {
  const { aDom, fClose, vaAnimation, fRunAnimationFrame,
    fFinishAnimations } = fCreateBrowser();
  try{
    const aDoc = aDom.window.document;
    const eLeftPane = aDoc.querySelector( "#left-pane" );
    aDoc.querySelector( '[role="tab"][data-kind="c"]' ).click();
    const fFile = ( sPath ) => aDoc.querySelector(
      `.file-button[data-file-path="${sPath}"]`
    );

    fFile( "src/first.js" ).click();
    expect( fFile( "src/first.js" ).getAttribute( "aria-expanded" )).toBe( "true" );
    expect( vaAnimation ).toHaveLength( 1 );
    expect( vaAnimation[ 0 ].vaKeyframe ).toEqual([
      { height: "0px", opacity: 0 }, { height: "80px", opacity: 1 }
    ]);
    expect( vaAnimation[ 0 ].aOptions ).toEqual({
      duration: 180, easing: "ease-out", fill: "forwards"
    });
    fRunAnimationFrame();
    fFinishAnimations();
    expect( vaAnimation[ 0 ].bCancelled ).toBe( true );
    expect( eLeftPane.scrollTop ).toBe( 10 );
    expect( aDoc.querySelector( ".file-tags" ).style.cssText ).toBe( "" );

    fFile( "src/second.js" ).click();
    expect( fFile( "src/first.js" ).getAttribute( "aria-expanded" )).toBe( "false" );
    expect( fFile( "src/second.js" ).getAttribute( "aria-expanded" )).toBe( "true" );
    expect( vaAnimation.slice( 1 ).map(( aAnimation ) => (
      aAnimation.vaKeyframe
    ))).toEqual([
      [ { height: "80px", opacity: 1 }, { height: "0px", opacity: 0 } ],
      [ { height: "0px", opacity: 0 }, { height: "80px", opacity: 1 } ]
    ]);
    const eOpening = fFile( "src/second.js" ).closest( ".file-entry" )
      .querySelector( ".file-tags" );
    fFinishAnimations();
    expect( vaAnimation.slice( 1 ).every(( aAnimation ) => aAnimation.bCancelled ))
      .toBe( true );
    expect( eLeftPane.scrollTop ).toBe( 20 );
    expect( fFile( "src/first.js" ).closest( ".file-entry" )
      .querySelector( ".file-tags" )).toBeNull();
    expect( eOpening.style.cssText ).toBe( "" );
    expect( eOpening.classList.contains( "file-tags-rolling-down" )).toBe( false );

    fFile( "src/second.js" ).click();
    expect( vaAnimation ).toHaveLength( 3,
      "selecting the expanded file again has no list transition to animate" );
  } finally{
    fClose();
  }
  const aReduced = fCreateBrowser({ bReducedMotion: true });
  try{
    const aReducedDoc = aReduced.aDom.window.document;
    aReducedDoc.querySelector( '[role="tab"][data-kind="c"]' ).click();
    const fReducedFile = ( sPath ) => aReducedDoc.querySelector(
      `.file-button[data-file-path="${sPath}"]`
    );
    fReducedFile( "src/first.js" ).click();
    fReducedFile( "src/second.js" ).click();
    expect( aReduced.vaAnimation ).toHaveLength( 0 );
    expect( fReducedFile( "src/first.js" ).getAttribute( "aria-expanded" ))
      .toBe( "false" );
    expect( fReducedFile( "src/second.js" ).getAttribute( "aria-expanded" ))
      .toBe( "true" );
    expect( fReducedFile( "src/first.js" ).closest( ".file-entry" )
      .querySelector( ".file-tags" )).toBeNull();
    expect( fReducedFile( "src/second.js" ).closest( ".file-entry" )
      .querySelector( ".file-tags" )).not.toBeNull();
  } finally{
    aReduced.fClose();
  }

  const aNoAnimationApi = fCreateBrowser({
    bNoMatchMedia: true, bNoAnimate: true
  });
  try{
    const aDoc = aNoAnimationApi.aDom.window.document;
    aDoc.querySelector( '[role="tab"][data-kind="c"]' ).click();
    aDoc.querySelector( '.file-button[data-file-path="src/first.js"]' ).click();
    expect( aNoAnimationApi.vaAnimation ).toHaveLength( 0 );
    expect( aDoc.querySelector( '.file-button[data-file-path="src/first.js"]' )
      .getAttribute( "aria-expanded" )).toBe( "true" );
  } finally{
    aNoAnimationApi.fClose();
  }
});

// @proves s-futoa8
// @proves s-pcwu6w
/* {#ut-ib40ml} */ test( "a new file selection cancels stale list motion before transitioning both files", () => {
  const { aDom, fClose, vaAnimation, fFinishAnimations } = fCreateBrowser();
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( '[role="tab"][data-kind="c"]' ).click();
    const fFile = ( sPath ) => aDoc.querySelector(
      `.file-button[data-file-path="${sPath}"]`
    );

    fFile( "src/first.js" ).click();
    const eFirstTags = fFile( "src/first.js" ).closest( ".file-entry" )
      .querySelector( ".file-tags" );
    expect( vaAnimation ).toHaveLength( 1 );
    fFile( "src/second.js" ).click();

    expect( vaAnimation[ 0 ].bCancelled ).toBe( true,
      "the prior opening animation is cancelled before the next transition" );
    expect( fFile( "src/first.js" ).getAttribute( "aria-expanded" ))
      .toBe( "false" );
    expect( fFile( "src/second.js" ).getAttribute( "aria-expanded" ))
      .toBe( "true" );
    expect( vaAnimation.slice( 1 )).toHaveLength( 2 );
    expect( vaAnimation.slice( 1 ).map(( aAnimation ) => (
      aAnimation.vaKeyframe
    ))).toEqual([
      [ { height: "80px", opacity: 1 }, { height: "0px", opacity: 0 } ],
      [ { height: "0px", opacity: 0 }, { height: "80px", opacity: 1 } ]
    ]);
    fFinishAnimations();
    expect( eFirstTags.isConnected ).toBe( false );
    expect( fFile( "src/second.js" ).closest( ".file-entry" )
      .querySelector( ".file-tags" ).style.cssText ).toBe( "" );
  } finally{
    fClose();
  }
});

// @proves s-futoa8
/* {#ut-hew48n} */ test( "changing tabs cancels and removes a closing file list", () => {
  const { aDom, fClose, vaAnimation } = fCreateBrowser();
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( '[role="tab"][data-kind="c"]' ).click();
    const fFile = ( sPath ) => aDoc.querySelector(
      `.file-button[data-file-path="${sPath}"]`
    );

    fFile( "src/first.js" ).click();
    fFile( "src/second.js" ).click();
    const eClosingTags = aDoc.querySelector( ".file-tags-rolling-up" );
    expect( eClosingTags ).not.toBeNull();
    expect( eClosingTags.isConnected ).toBe( true );
    expect( vaAnimation ).toHaveLength( 3 );

    aDoc.querySelector( '[role="tab"][data-kind="s"]' ).click();
    expect( eClosingTags.isConnected ).toBe( false );
    expect( aDoc.querySelector( ".file-tags-rolling-up" )).toBeNull();
    expect( vaAnimation.slice( 1 ).every(( aAnimation ) => aAnimation.bCancelled ))
      .toBe( true );

    aDoc.querySelector( '[role="tab"][data-kind="c"]' ).click();
    fFile( "src/first.js" ).click();
    const eOpeningTags = fFile( "src/first.js" ).closest( ".file-entry" )
      .querySelector( ".file-tags" );
    expect( eOpeningTags.style.height ).toBe( "0px" );
    expect( eOpeningTags.style.overflow ).toBe( "hidden" );
    aDoc.querySelector( '[role="tab"][data-kind="s"]' ).click();
    expect( eOpeningTags.style.height ).toBe( "" );
    expect( eOpeningTags.style.overflow ).toBe( "" );
    expect( eOpeningTags.style.opacity ).toBe( "" );
    expect( vaAnimation[ 3 ].bCancelled ).toBe( true );
  } finally{
    fClose();
  }
});
