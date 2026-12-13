"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "// @implements s-1xji25" );
const sEndMarker = "\nfRenderFileTree();";
const nEnd = sBrowserScript.indexOf( sEndMarker, nStart ) + sEndMarker.length;
const sHandlers = sBrowserScript.slice( nStart, nEnd );

// @proves s-1xji25
// @proves s-492yro
/* {#ut-hjp1a4} */ test( "artifact tab clicks and keyboard selection rerender the file tree", () => {
  expect( nStart ).toBeGreaterThanOrEqual( 0 );
  expect( nEnd ).toBeGreaterThan( nStart );

  const vaCalls = [];
  const vaTab = [ "modules", "m", "s", "g", "t", "c" ].map(( sKind ) => ({
    dataset: { kind: sKind },
    focus: ( aOptions ) => vaCalls.push([ "focus", sKind, aOptions ]),
    click: () => fClick({ target: { closest: () => ({
      dataset: { kind: sKind }
    })}})
  }));
  const maHandler = new Map();
  const aContext = {
    eFileTabs: {
      addEventListener: ( sType, fHandler ) => maHandler.set( sType, fHandler ),
      querySelectorAll: () => vaTab
    },
    fCancelFileTransition: () => vaCalls.push([ "cancel" ]),
    sActiveTab: "modules",
    sPreferredSpecTab: "modules",
    fRenderFileTree: () => vaCalls.push([ "render" ])
  };
  vm.runInNewContext( sHandlers, aContext );
  const fClick = maHandler.get( "click" );
  const fKeydown = maHandler.get( "keydown" );
  vaCalls.splice( 0 );

  fClick({ target: { closest: () => vaTab[ 2 ] }});
  expect( aContext.sActiveTab ).toBe( "s" );
  expect( vaCalls.splice( 0 )).toEqual([ [ "cancel" ], [ "render" ] ]);

  fClick({ target: { closest: () => vaTab[ 0 ] }});
  expect( aContext.sActiveTab ).toBe( "modules" );
  expect( vaCalls.splice( 0 )).toEqual([ [ "cancel" ], [ "render" ] ]);

  fClick({ target: { closest: () => null }});
  expect( vaCalls ).toEqual([]);

  let bPrevented = false;
  fKeydown({
    key: "ArrowRight",
    target: { closest: () => vaTab[ 1 ] },
    preventDefault: () => { bPrevented = true; }
  });
  expect( bPrevented ).toBe( true );
  expect( vaCalls.splice( 0 )).toEqual([
    [ "focus", "s", { preventScroll: true } ], [ "cancel" ], [ "render" ]
  ]);
  expect( aContext.sActiveTab ).toBe( "s" );

  bPrevented = false;
  fKeydown({
    key: "ArrowLeft",
    target: { closest: () => vaTab[ 0 ] },
    preventDefault: () => { bPrevented = true; }
  });
  expect( bPrevented ).toBe( true );
  expect( vaCalls.splice( 0 )).toEqual([
    [ "focus", "c", { preventScroll: true } ], [ "cancel" ], [ "render" ]
  ]);
  expect( aContext.sActiveTab ).toBe( "c" );

  bPrevented = false;
  fKeydown({
    key: "Enter",
    target: { closest: () => vaTab[ 2 ] },
    preventDefault: () => { bPrevented = true; }
  });
  expect( bPrevented ).toBe( false );
  expect( vaCalls ).toEqual([]);

  bPrevented = false;
  fKeydown({
    key: "ArrowRight",
    target: { closest: () => null },
    preventDefault: () => { bPrevented = true; }
  });
  expect( bPrevented ).toBe( false );
  expect( vaCalls ).toEqual([]);
});
