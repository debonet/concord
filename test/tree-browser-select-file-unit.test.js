"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "const fSelectFile = ( sPath, aOptions = {}) => {" );
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = () => {
  const vaEvent = [];
  const eBreadcrumb = { hidden: false, replaceChildren: () => vaEvent.push([ "clear-breadcrumb" ]) };
  const eContext = { hidden: false, replaceChildren: () => vaEvent.push([ "clear-context" ]) };
  const eSourceView = {};
  const eSourceFile = {};
  const aContext = {
    module: { exports: null },
    maSource: new Map([
      [ "test/widget.test.js", { sPath: "test/widget.test.js" } ],
      [ "specs/widget.md", { sPath: "specs/widget.md" } ],
      [ "src/tool.js", { sPath: "src/tool.js" } ],
      [ "src/loose.js", { sPath: "src/loose.js" } ]
    ]),
    asExpandedFile: new Set([ "src/old.js" ]),
    maNode: new Map([
      [ "test-file-node", { id: "test-file-node", sType: "file" } ],
      [ "spec-node", { id: "spec-node", sType: "s" } ]
    ]),
    sActiveTab: "code",
    sPreferredSpecTab: "specs",
    sCurrentPath: null,
    sSelectedTagKey: "old-tag",
    sSelectedNavigationGroupKey: null,
    sSelected: null,
    vaBreadcrumb: [ "#m-root" ],
    eSourceView,
    eSourceFile,
    document: {
      getElementById: ( sId ) => sId === "breadcrumbs" ? eBreadcrumb : eContext
    },
    fsKindForTag: () => "tests",
    fRenderBreadcrumb: () => vaEvent.push([ "render-breadcrumb" ]),
    fRenderContextPath: ( aNode ) => vaEvent.push([ "render-context", aNode.id ]),
    fSetHistory: ( aState, aOptions ) => vaEvent.push([
      "history", JSON.parse( JSON.stringify( aState )), aOptions
    ]),
    fRenderFileTree: ( aMotion ) => vaEvent.push([ "render-tree", aMotion ]),
    fPreserveLeftSelectionPosition: ( aOptions ) => vaEvent.push([
      "preserve-left", aOptions.nLeftViewportTop
    ]),
    fAnimateFileTransition: ( aMotion ) => vaEvent.push([ "animate", aMotion ]),
    fShowSource: ( ...vaArg ) => vaEvent.push([ "show-source", ...vaArg ]),
    fScrollElementToThird: ( ePane, eTarget ) => vaEvent.push([
      "scroll-third", ePane === eSourceView, eTarget === eSourceFile
    ])
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fSelectFile;", aContext );
  return { aContext, vaEvent, fSelectFile: aContext.module.exports,
    eBreadcrumb, eContext };
};

// @proves s-h4734p
// @proves s-9o22fp
// @proves s-y7h3u2
// @proves s-mj7kdq
// @proves s-46e2n8
// @proves s-4ke08t
// @proves s-futoa8
// @proves s-pcwu6w
// @proves s-9b815b
// @proves s-po5x3x
// @proves s-p7cquo
// @proves s-vg8mup
// @proves s-4dzcmn
/* {#ut-o5iofw} */ test( "file selection preserves navigation, module preference, position, and transition state", () => {
  const { aContext, vaEvent, fSelectFile, eBreadcrumb, eContext } = faHarness();

  fSelectFile( "test/widget.test.js", {
    bFromTree: true, nLeftViewportTop: 120, sNodeId: "test-file-node"
  });

  expect( aContext.sActiveTab ).toBe( "tests" );
  expect( aContext.sCurrentPath ).toBe( "test/widget.test.js" );
  expect( Array.from( aContext.asExpandedFile )).toEqual([ "test/widget.test.js" ]);
  expect( aContext.sSelected ).toBe( "test-file-node" );
  expect( aContext.vaBreadcrumb ).toEqual([ "test-file-node" ]);
  expect( JSON.parse( JSON.stringify( vaEvent.find(([ s ]) => s === "history" )[ 1 ])))
    .toMatchObject({
      sPath: "test/widget.test.js", sNodeId: "test-file-node", sTab: "tests",
      vaBreadcrumb: [ "test-file-node" ]
    });
  const aMotion = vaEvent.find(([ s ]) => s === "render-tree" )[ 1 ];
  expect( aMotion ).toEqual({
    sOpeningPath: "test/widget.test.js", sClosingPath: "src/old.js", nAnchorTop: 120
  });
  expect( vaEvent.map(([ s ]) => s ).slice(-5)).toEqual([
    "render-tree", "preserve-left", "animate", "show-source", "scroll-third"
  ]);
  expect( vaEvent.find(([ s ]) => s === "show-source" )).toEqual([
    "show-source", "test/widget.test.js", null, false, false, null
  ]);
  expect( vaEvent.at(-1) ).toEqual([ "scroll-third", true, true ]);

  fSelectFile( "specs/widget.md", {
    bFromTree: true, nLeftViewportTop: 88, nAnchorLine: 17,
    sNavigationGroupKey: "heading:api", sNodeId: "spec-node"
  });

  expect( aContext.sActiveTab ).toBe( "specs" );
  expect( aContext.sPreferredSpecTab ).toBe( "specs" );
  expect( Array.from( aContext.asExpandedFile )).toEqual([ "specs/widget.md" ]);
  expect( aContext.sSelectedNavigationGroupKey ).toBe( "heading:api" );
  expect( vaEvent.findLast(([ s ]) => s === "show-source" )).toEqual([
    "show-source", "specs/widget.md", null, false, false, 17
  ]);
  expect( vaEvent.filter(([ s ]) => s === "scroll-third" )).toHaveLength( 1 );

  fSelectFile( "src/tool.js", {
    bFromTree: true, nLeftViewportTop: 74,
    sNavigationGroupKey: "function:work", nAnchorLine: 42, sTab: "code"
  });

  expect( aContext.sActiveTab ).toBe( "code" );
  expect( aContext.sSelectedNavigationGroupKey ).toBe( "function:work" );
  expect( vaEvent.findLast(([ s ]) => s === "show-source" )).toEqual([
    "show-source", "src/tool.js", null, false, false, 42
  ]);
  expect( eBreadcrumb.hidden ).toBe( true );
  expect( eContext.hidden ).toBe( true );

  fSelectFile( "src/loose.js" );

  expect( Array.from( aContext.asExpandedFile )).toEqual([ "src/loose.js" ]);
  expect( aContext.vaBreadcrumb ).toEqual([]);
  expect( aContext.sSelected ).toBe( null );
  expect( vaEvent.findLast(([ s ]) => s === "show-source" )).toEqual([
    "show-source", "src/loose.js", null, false, false, null
  ]);
});
