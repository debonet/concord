"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf(
  "const fToggleModule = ( aModule, eClicked ) => {"
);
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = () => {
  const vaCall = [];
  const aContext = {
    module: { exports: null },
    sExpandedModuleId: null,
    fShowModule: ( aModule ) => vaCall.push([ "show", aModule.id ]),
    fRenderFileTree: ( aMotion ) => vaCall.push([ "render", aMotion ]),
    fAnimateFileTransition: ( aMotion ) => vaCall.push([ "animate", aMotion ])
  };
  fRunBrowserSnippet( sFunction + "\nmodule.exports = fToggleModule;", aContext );
  return { aContext, vaCall, fToggleModule: aContext.module.exports };
};

// @spec specs/concord-tree-modules.md
// @proves s-f3f0nv
// @proves s-0adtt0
// @proves s-9d551b
/* {#ut-5917ns} */ test( "module toggle selects one expanded row and passes its anchor motion to rendering", () => {
  const { aContext, vaCall, fToggleModule } = faHarness();
  const aAlpha = { id: "module-alpha" };
  const aBeta = { id: "module-beta" };
  const eAlpha = { getBoundingClientRect: () => ({ top: 48 }) };
  const eBeta = { getBoundingClientRect: () => ({ top: 92 }) };

  fToggleModule( aAlpha, eAlpha );
  expect( aContext.sExpandedModuleId ).toBe( "module-alpha" );
  expect( vaCall[ 0 ]).toEqual([ "show", "module-alpha" ]);
  expect( vaCall[ 1 ]).toEqual([ "render", {
    sOpeningModuleId: "module-alpha",
    sClosingModuleId: null,
    sAnchorModuleId: "module-alpha",
    nAnchorTop: 48
  }]);
  expect( vaCall[ 2 ][ 0 ]).toBe( "animate" );
  expect( vaCall[ 2 ][ 1 ]).toBe( vaCall[ 1 ][ 1 ]);

  vaCall.length = 0;
  fToggleModule( aBeta, eBeta );
  expect( aContext.sExpandedModuleId ).toBe( "module-beta" );
  expect( vaCall[ 1 ]).toEqual([ "render", {
    sOpeningModuleId: "module-beta",
    sClosingModuleId: "module-alpha",
    sAnchorModuleId: "module-beta",
    nAnchorTop: 92
  }]);

  vaCall.length = 0;
  fToggleModule( aBeta, eBeta );
  expect( aContext.sExpandedModuleId ).toBeNull();
  expect( vaCall[ 1 ]).toEqual([ "render", {
    sOpeningModuleId: null,
    sClosingModuleId: "module-beta",
    sAnchorModuleId: "module-beta",
    nAnchorTop: 92
  }]);
});
