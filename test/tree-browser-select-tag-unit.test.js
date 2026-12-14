"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf(
  "const fSelectTag = ( aSource, aTag, aOptions = {}) => {"
);
const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = () => {
  const vaEvent = [];
  const eSourceView = {};
  const eSourceFile = {};
  const aNode = { id: "s:spec1", sType: "s" };
  const aContext = {
    module: { exports: null },
    sCurrentPath: "src/old.js",
    sSelectedTagKey: "old-tag",
    sSelectedNavigationGroupKey: "old-group",
    sSelected: "s:old",
    asExpandedFile: new Set([ "src/old.js", "test/old.test.js" ]),
    maNode: new Map([[ "s:spec1", aNode ]]),
    sActiveTab: "code",
    sPreferredSpecTab: "modules",
    vaBreadcrumb: [ "#m-root" ],
    eSourceView,
    eSourceFile,
    bSameCurrent: false,
    fsTagKey: ( sPath, aTag ) => sPath + "#" + aTag.nStart,
    fbSameCurrentSpec: ( sNodeId ) => (
      aContext.bSameCurrent && sNodeId === "s:spec1"
    ),
    fCancelFileTransition: () => vaEvent.push([ "cancel-transition" ]),
    fsKindForTag: () => "specs",
    document: {
      getElementById: () => ({ replaceChildren(){}, hidden: false })
    },
    fRenderContextPath: ( aSelected ) => vaEvent.push([
      "render-context", aSelected.id
    ]),
    fRenderBreadcrumb: () => vaEvent.push([ "render-breadcrumb" ]),
    fSetHistory: ( aState, aOptions ) => vaEvent.push([
      "history", JSON.parse( JSON.stringify( aState )), aOptions
    ]),
    fRenderFileTree: () => vaEvent.push([ "render-tree" ]),
    fPreserveLeftSelectionPosition: ( aOptions ) => vaEvent.push([
      "preserve-left", aOptions.nLeftViewportTop
    ]),
    eLeftPane: {},
    eFileTree: { querySelectorAll: () => [] },
    fShowTagSnippet: ( sPath, aTag ) => vaEvent.push([
      "show-snippet", sPath, aTag.nStart
    ]),
    fScrollElementToThird: ( ePane, eTarget ) => vaEvent.push([
      "scroll-third", ePane === eSourceView, eTarget === eSourceFile
    ])
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fSelectTag;", aContext );
  return { aContext, vaEvent, fSelectTag: aContext.module.exports,
    eSourceView, eSourceFile };
};

// @proves s-46e2n8
// @proves s-4ke08t
// @proves s-hb9lk5
// @proves s-m9y3o3
// @proves s-mj7kdq
// @proves s-p7cquo
// @proves s-vg8mup
// @proves s-0jh0fh
// @proves s-4dzcmn
/* {#ut-0iex6a} */ test( "tag selection updates its file, navigation, and panes exactly once", () => {
  const { aContext, vaEvent, fSelectTag, eSourceView, eSourceFile } = faHarness();
  const aSource = { sPath: "specs/widget.md" };
  const aTag = { sNodeId: "s:spec1", nStart: 12 };
  const aOptions = {
    bFromTree: true,
    nLeftViewportTop: 96,
    vaBreadcrumb: [ "s:spec1" ]
  };

  fSelectTag( aSource, aTag, aOptions );

  expect( aContext.sCurrentPath ).toBe( "specs/widget.md" );
  expect( aContext.sSelectedTagKey ).toBe( "specs/widget.md#12" );
  expect( aContext.sSelected ).toBe( "s:spec1" );
  expect( aContext.sActiveTab ).toBe( "modules" );
  expect( aContext.vaBreadcrumb ).toEqual([ "s:spec1" ]);
  expect( Array.from( aContext.asExpandedFile )).toEqual([ "specs/widget.md" ]);
  expect( vaEvent.find(([ s ]) => s === "history" )[ 1 ]).toMatchObject({
    sPath: "specs/widget.md",
    sTagKey: "specs/widget.md#12",
    sNodeId: "s:spec1",
    sTab: "modules",
    vaBreadcrumb: [ "s:spec1" ]
  });
  expect( vaEvent ).toContainEqual([ "preserve-left", 96 ]);
  expect( vaEvent ).toContainEqual([ "show-snippet", "specs/widget.md", 12 ]);
  expect( vaEvent ).toContainEqual([ "scroll-third", true, true ]);

  const cEventsBeforeSameSelection = vaEvent.length;
  const sPathBeforeSameSelection = aContext.sCurrentPath;
  aContext.bSameCurrent = true;
  fSelectTag({ sPath: "specs/duplicate.md" }, { ...aTag, nStart: 40 }, {
    bFromTree: true, nLeftViewportTop: 40
  });

  expect( vaEvent ).toHaveLength( cEventsBeforeSameSelection );
  expect( aContext.sCurrentPath ).toBe( sPathBeforeSameSelection );
  expect( aContext.sSelectedTagKey ).toBe( "specs/widget.md#12" );
});

/* {#ut-oxfwsv} */ test( "right-pane tag navigation extends the breadcrumb path", () => {
  const { aContext, fSelectTag } = faHarness();
  fSelectTag({ sPath: "specs/widget.md" }, { sNodeId: "s:spec1", nStart: 12 });
  expect( aContext.vaBreadcrumb ).toEqual([ "#m-root", "s:spec1" ]);
});
