"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf(
  'window.addEventListener( "popstate", ( e ) => {'
);
const nEnd = sBrowserScript.indexOf( "\n});", nStart ) + 4;
const sHandler = sBrowserScript.slice( nStart, nEnd );

// @spec specs/concord-tree-modules.md
// @proves s-af9xzw
// @proves s-vg8mup
/* {#ut-0n8o3x} */ test( "history restores the selected artifact tab and module preference", () => {
  expect( nStart ).toBeGreaterThanOrEqual( 0 );
  expect( sHandler ).toContain( 'window.addEventListener( "popstate"' );

  let fPopState = null;
  const vaCall = [];
  const aSpec = { sPath: "specs/alpha.md", vaKind: [ "s" ], vaTag: [
    { sKey: "s-alpha" }
  ]};
  const aCode = { sPath: "src/alpha.js", vaKind: [ "c" ] };
  const aContext = {
    module: { exports: null },
    window: { addEventListener: ( sName, fHandler ) => {
      if( sName === "popstate" ){ fPopState = fHandler; }
    }},
    maSource: new Map([
      [ aSpec.sPath, aSpec ], [ aCode.sPath, aCode ]
    ]),
    sActiveTab: "modules",
    sPreferredSpecTab: "modules",
    fsTagKey: ( sPath, aTag ) => sPath + ":" + aTag.sKey,
    fSelectFile: ( ...vaArg ) => vaCall.push([ "file", ...vaArg ]),
    fSelectTag: ( ...vaArg ) => vaCall.push([ "tag", ...vaArg ])
  };
  fRunBrowserSnippet( sHandler, aContext );

  fPopState({ state: {
    sPath: aSpec.sPath, sTab: "s", sNodeId: "spec-node",
    nAnchorLine: 12, sNavigationGroupKey: "heading:api",
    vaBreadcrumb: [ "#m-alpha", "#s-alpha" ]
  }});
  expect( aContext.sActiveTab ).toBe( "s" );
  expect( aContext.sPreferredSpecTab ).toBe( "s" );
  expect( vaCall[ 0 ]).toEqual([ "file", aSpec.sPath, {
    bFromHistory: true,
    sNodeId: "spec-node",
    sTab: "s",
    nAnchorLine: 12,
    sNavigationGroupKey: "heading:api",
    vaBreadcrumb: [ "#m-alpha", "#s-alpha" ]
  }]);

  fPopState({ state: { sPath: aCode.sPath, sTab: "code" }});
  expect( aContext.sActiveTab ).toBe( "code" );
  expect( aContext.sPreferredSpecTab ).toBe( "s" );
  expect( vaCall[ 1 ]).toEqual([ "file", aCode.sPath, {
    bFromHistory: true,
    sNodeId: null,
    sTab: "code",
    nAnchorLine: null,
    sNavigationGroupKey: null,
    vaBreadcrumb: []
  }]);

  fPopState({ state: {
    sPath: aSpec.sPath, sTab: "modules", sTagKey: "specs/alpha.md:s-alpha",
    vaBreadcrumb: [ "#m-alpha", "#s-alpha" ]
  }});
  expect( aContext.sActiveTab ).toBe( "modules" );
  expect( aContext.sPreferredSpecTab ).toBe( "modules" );
  expect( vaCall[ 2 ]).toEqual([ "tag", aSpec, aSpec.vaTag[ 0 ], {
    bFromHistory: true,
    vaBreadcrumb: [ "#m-alpha", "#s-alpha" ]
  }]);

  fPopState({ state: { sPath: "missing/spec.md", sTab: "s" }});
  expect( vaCall ).toHaveLength( 3 );
});
