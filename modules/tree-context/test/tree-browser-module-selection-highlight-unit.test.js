"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowser = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowser.indexOf(
  "const fRenderFileTree = ( aMotion = null ) => {"
);
const nEnd = sBrowser.indexOf( "\n};", nStart ) + 3;
const sRender = sBrowser.slice( nStart, nEnd );

// @spec specs/concord-tree-modules.md
// @proves s-gzi0o2
// @proves s-f3f0nv
// @proves s-l8m4q2
// @proves s-qwagh7
// @proves s-lejmom
// @proves s-3o62g4
// @proves s-1rxs4t
// @proves s-hjhnid
/* {#ut-8rniax} */ test( "module list highlights the selected specification", () => {
  const aDom = new JSDOM(
    "<main id='left'><div id='tabs'><button role='tab' "
      + "data-kind='modules'></button></div><ul id='tree'></ul></main>"
  );
  const document = aDom.window.document;
  const eLeftPane = document.querySelector( "#left" );
  const eFileTabs = document.querySelector( "#tabs" );
  const eFileTree = document.querySelector( "#tree" );
  const fe = ( sTag, sText = null, sClass = "" ) => {
    const e = document.createElement( sTag );
    if( sText !== null ){ e.textContent = sText; }
    if( sClass ){ e.className = sClass; }
    return e;
  };
  const fToggleModule = jest.fn();
  const vaModuleFileGroupCall = [];
  const aContext = {
    document,
    module: { exports: null },
    eLeftPane,
    eFileTabs,
    eFileTree,
    asExpandedFile: new Set(),
    aExpandedFileView: null,
    sActiveTab: "modules",
    sCurrentPath: null,
    sSelected: "s:s-current",
    sSelectedModuleId: "module-one",
    sSelectedProposalId: null,
    sExpandedModuleId: "module-one",
    aExpandedModuleCategory: null,
    aExpandedModuleHeadingPath: null,
    aGraph: {
      vaNode: [{ id: "s:s-current", sKey: "s-current", sType: "s",
        sPath: "specs/current.md", nLine: 2 }, {
        id: "tu:ut-module", sKey: "ut-module", sType: "tu",
        sPath: "test/module.test.js", nLine: 6 }, {
        id: "impl:#im-module", sKey: "#im-module", sType: "impl",
        sPath: "src/module.js", nLine: 3
      }],
      vaModule: [{
        id: "module-one",
        name: "Reader",
        color: "#123456",
        specification_ids: [ "s-other", "s-current" ],
        implementation_groups: [{ path: "src/module.js",
          implementation_id: "#im-module", test_unit_ids: [ "#ut-module" ],
          integration_test_unit_ids: [], test_paths: [ "test/module.test.js" ] }]
      }],
      vaSource: [{
        sPath: "specs/current.md",
        vaTag: [{ sNodeId: "s:s-current", sNavigationGroupKey: "purpose" }],
        vaNavigationGroup: [{ sKey: "purpose", sName: "Purpose",
          sParentKey: null, nStartLine: 1 }]
      }],
      vsUnassignedSpec: []
    },
    fe,
    fColorDot: () => fe( "span" ),
    fModuleName: ( aModule ) => aModule.name || aModule.id,
    fToggleModule,
    fBindExclusiveDisclosures( vaDisclosure ){
      vaDisclosure.forEach(( eDisclosure ) => {
        eDisclosure.querySelector( ":scope > summary" ).addEventListener(
          "click", () => {
            if( !eDisclosure.open ){
              vaDisclosure.forEach(( eOther ) => {
                if( eOther !== eDisclosure ){ eOther.open = false; }
              });
            }
          }
        );
      });
    },
    fAppendModuleCategory( eParent, sName, sKind, fAppend,
      bInitiallyOpen = true ){
      const eDetails = fe( "details", null, "module-artifact-category" );
      eDetails.open = bInitiallyOpen;
      eDetails.dataset.moduleKind = sKind;
      eDetails.appendChild( fe( "summary", sName,
        "module-artifact-category-title" ));
      const eContents = fe( "div" );
      fAppend( eContents );
      eDetails.appendChild( eContents );
      const eItem = fe( "li" );
      eItem.appendChild( eDetails );
      eParent.appendChild( eItem );
    },
    fAppendModuleFileGroups( eParent, aModule, sKind, bFromTree ){
      vaModuleFileGroupCall.push([ aModule.id, sKind, bFromTree ]);
      const sPath = sKind === "t" ? "test/module.test.js" : "src/module.js";
      const sTag = sKind === "t" ? "#ut-module" : "#im-module";
      eParent.append( fe( "button", sPath ), fe( "button", sTag ));
    },
    fApplyModuleTagColor: () => {},
    fSelectNode: () => {}
  };
  fRunBrowserSnippet( sRender + "\nmodule.exports = fRenderFileTree;", aContext );
  aContext.module.exports();

  const eCurrent = eFileTree.querySelector(
    '.module-members [aria-current="page"]'
  );
  expect( eCurrent ).not.toBeNull();
  expect( eCurrent.tagName ).toBe( "SPAN" );
  expect( eCurrent.textContent ).toBe( "#s-current" );
  expect( eFileTree.querySelector( ".module-button" )).not.toBeNull();
  expect( eFileTree.querySelector( ".module-artifact-category-title" ))
    .not.toBeNull();
  expect( eFileTree.querySelector( ".module-source-link" )).toMatchObject({
    className: "module-source-link"
  });
  const eOther = Array.from(
    eFileTree.querySelectorAll( ".module-members button" )
  ).find(( eButton ) => eButton.textContent === "#s-other" );
  expect( eOther ).not.toBeUndefined();
  expect( eOther.hasAttribute( "aria-current" )).toBe( false );
  expect( eFileTree.querySelectorAll( ".module-category-list li" )).toHaveLength( 3 );
  const vaCategory = Array.from(
    eFileTree.querySelectorAll( ".module-artifact-category" )
  );
  expect( vaCategory.map(( eCategory ) => eCategory.dataset.moduleKind ))
    .toEqual([ "s", "t", "c" ]);
  expect( vaCategory.every(( eCategory ) => !eCategory.open )).toBe( true );
  expect( vaModuleFileGroupCall ).toEqual([
    [ "module-one", "t", true ], [ "module-one", "impl", true ]
  ]);
  expect( eFileTree.textContent ).toContain( "test/module.test.js" );
  expect( eFileTree.textContent ).toContain( "#ut-module" );
  expect( eFileTree.textContent ).toContain( "src/module.js" );
  expect( eFileTree.textContent ).toContain( "#im-module" );
  vaCategory[ 1 ].querySelector( "summary" ).click();
  expect( vaCategory.map(( eCategory ) => eCategory.open ))
    .toEqual([ false, true, false ]);
  vaCategory[ 1 ].querySelector( "summary" ).click();
  expect( vaCategory.every(( eCategory ) => !eCategory.open )).toBe( true );
  expect( eFileTree.querySelector(
    '.module-members [aria-current="page"]'
  ).textContent ).toBe( "#s-current" );
  expect( aContext.sSelected ).toBe( "s:s-current" );
  const eModuleButton = eFileTree.querySelector( ".module-button" );
  eModuleButton.click();
  expect( fToggleModule ).toHaveBeenCalledTimes( 1 );
  expect( fToggleModule.mock.calls[ 0 ][ 0 ].id ).toBe( "module-one" );
  expect( fToggleModule.mock.calls[ 0 ][ 1 ]).toBe( eModuleButton );
  aDom.window.close();
});
