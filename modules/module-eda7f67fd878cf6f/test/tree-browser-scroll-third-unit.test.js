"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "const fScrollElementToThird =" );
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );
const fCreateScroll = () => {
  const aContext = { module: { exports: null }, Math };
  fRunBrowserSnippet( sFunction + "\nmodule.exports = fScrollElementToThird;", aContext );
  return aContext.module.exports;
};

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @proves s-mj7kdq
/* {#ut-0c57cp} */ test( "scrolls the selected source location to one-third of the pane", () => {
  const fScrollElementToThird = fCreateScroll();
  const ePane = {
    clientHeight: 900,
    scrollTop: 40,
    getBoundingClientRect: () => ({ top: 100 })
  };
  const eTarget = { getBoundingClientRect: () => ({ top: 450 }) };

  fScrollElementToThird( ePane, eTarget );

  expect( ePane.scrollTop ).toBe( 90 );
});

// @proves s-mj7kdq
/* {#ut-vcfyai} */ test( "accounts for prior scrolling and clamps at the pane top", () => {
  const fScrollElementToThird = fCreateScroll();
  const ePane = {
    clientHeight: 600,
    scrollTop: 240,
    getBoundingClientRect: () => ({ top: 40 })
  };
  fScrollElementToThird( ePane, {
    getBoundingClientRect: () => ({ top: 520 })
  });
  expect( ePane.scrollTop ).toBe( 520 );

  ePane.scrollTop = 0;
  fScrollElementToThird( ePane, {
    getBoundingClientRect: () => ({ top: 100 })
  });
  expect( ePane.scrollTop ).toBe( 0 );
});

// @proves s-mj7kdq
/* {#ut-sy5k3g} */ test( "does nothing when the target is absent or the pane has no height", () => {
  const fScrollElementToThird = fCreateScroll();
  let cMeasurements = 0;
  const ePane = {
    clientHeight: 600,
    scrollTop: 25,
    getBoundingClientRect(){
      cMeasurements += 1;
      return { top: 40 };
    }
  };
  fScrollElementToThird( ePane, null );
  expect( ePane.scrollTop ).toBe( 25 );
  expect( cMeasurements ).toBe( 0 );

  ePane.clientHeight = 0;
  fScrollElementToThird( ePane, {
    getBoundingClientRect(){
      cMeasurements += 1;
      return { top: 520 };
    }
  });
  expect( ePane.scrollTop ).toBe( 25 );
  expect( cMeasurements ).toBe( 0 );
});
