"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf(
  "const fSetHistory = ( aState, aOptions ) => {"
);
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = ( aInitialState = null ) => {
  const vaHistoryCall = [];
  const aContext = {
    module: { exports: null },
    window: { history: {
      state: aInitialState,
      pushState: ( aState, sTitle, sHash ) => vaHistoryCall.push([
        "push", aState, sTitle, sHash
      ]),
      replaceState: ( aState, sTitle, sHash ) => vaHistoryCall.push([
        "replace", aState, sTitle, sHash
      ])
    }}
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fSetHistory;", aContext );
  return { fSetHistory: aContext.module.exports, vaHistoryCall };
};

// @proves s-vg8mup
/* {#ut-3wxggd} */ test( "history records distinct selections and ignores restoration", () => {
  const aInitialState = {
    sPath: "specs/tree.md",
    sTagKey: "specs/tree.md#s-one",
    sNodeId: "s-one",
    sTab: "specs",
    nAnchorLine: 12,
    sNavigationGroupKey: "heading:overview",
    vaBreadcrumb: [ "#m-root", "#s-one" ]
  };
  const { fSetHistory, vaHistoryCall } = faHarness( aInitialState );

  fSetHistory( aInitialState, { bPushHistory: true });
  expect( vaHistoryCall ).toEqual([]);

  const aNextState = { ...aInitialState, nAnchorLine: 13 };
  fSetHistory( aNextState, { bPushHistory: true });
  expect( vaHistoryCall ).toEqual([[
    "push", aNextState, "", "#tag=specs%2Ftree.md%23s-one"
  ]]);

  const aFileState = {
    ...aNextState, sTagKey: null, sNodeId: null, nAnchorLine: 20
  };
  fSetHistory( aFileState, {});
  expect( vaHistoryCall.at( -1 )).toEqual([
    "replace", aFileState, "", "#file=specs%2Ftree.md&line=20"
  ]);

  fSetHistory( aFileState, { bFromHistory: true, bPushHistory: true });
  expect( vaHistoryCall ).toHaveLength( 2 );
});
