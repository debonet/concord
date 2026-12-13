// @spec specs/concord-tree-modules.md
"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "function fSelectNode(" );
const nEnd = sBrowserScript.indexOf( "\n}", nStart ) + 2;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const fSelectNodeFor = ( fIsCurrent ) => {
  const aContext = {
    module: { exports: null },
    maNode: new Map([[ "s:current", { sPath: "specs/current.md" } ]]),
    fbSameCurrentSpec: fIsCurrent,
    maSource: new Proxy({}, {
      get(){ throw new Error( "current selection must return before source lookup" ); }
    })
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fSelectNode;", aContext );
  return aContext.module.exports;
};

// @proves s-hb9lk5
/* {#ut-jcgs6r} */ test( "selecting the current spec returns before changing the view or history", () => {
  const vaChecked = [];
  const fSelectNode = fSelectNodeFor(( sNodeId ) => {
    vaChecked.push( sNodeId );
    return true;
  });

  expect( fSelectNode( "s:current" )).toBeUndefined();
  expect( vaChecked ).toEqual([ "s:current" ]);
});
