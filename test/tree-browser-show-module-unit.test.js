"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const fExtract = ( sStart ) => {
  const nStart = sBrowserScript.indexOf( sStart );
  const nEnd = sBrowserScript.indexOf( "\n};", nStart ) + 3;
  return sBrowserScript.slice( nStart, nEnd );
};
const nModuleNameStart = sBrowserScript.indexOf(
  "const fModuleName = ( aModule ) => aModule.name || aModule.id;"
);
const sModuleName = sBrowserScript.slice(
  nModuleNameStart,
  nModuleNameStart + "const fModuleName = ( aModule ) => aModule.name || aModule.id;".length
);
const sFunctions = [
  fExtract( "const fe = ( sTag, sText, sClass = \"\" ) => {" ),
  fExtract( "const fColorDot = ( sColor, sLabel ) => {" ),
  sModuleName,
  fExtract( "const faModuleFileGroups = ( aModule, sKind ) => {" ),
  fExtract( "const fAppendModuleCategory = ( eParent, sName, sKind, fAppend,\n  bInitiallyOpen = true ) => {" ),
  fExtract( "const fAppendModuleTagNodes = ( eParent, vaNode, bGrid, bFromTree ) => {" ),
  fExtract( "const fAppendModuleFileGroups = ( eParent, aModule, sKind, bFromTree ) => {" ),
  fExtract( "const fAppendArtifactLinks = ( eParent, vsId, sType ) => {" ),
  fExtract( "const fAppendModuleSpecifications = ( eParent, aModule ) => {" ),
  fExtract( "const fShowModule = ( aModule ) => {" ),
  "module.exports = { faModuleFileGroups, fShowModule, fAppendModuleSpecifications };"
].join( "\n" );

const faHarness = () => {
  const aDom = new JSDOM( "<main id='source'></main><h1 id='title'></h1>" );
  const eSourceFile = aDom.window.document.querySelector( "#source" );
  const eSourceTitle = aDom.window.document.querySelector( "#title" );
  const vaFileCall = [];
  const vaSelectFileCall = [];
  const fSelectNode = jest.fn();
  const aSource = {
    sPath: "specs/storage.md",
    sText: "# Storage\n* {#s-read}Reads values.\n"
      + "## Reading\n* {#s-write}Writes values.\n",
    vaKind: [ "s" ],
    vaTag: [{ sNodeId: "s:s-read", sNavigationGroupKey: "heading:1" }, {
      sNodeId: "s:s-write", sNavigationGroupKey: "heading:2"
    }],
    vaNavigationGroup: [{ sKey: "heading:1", sName: "Storage",
      nStartLine: 1, sParentKey: null }, {
      sKey: "heading:2", sName: "Reading", nStartLine: 3,
      sParentKey: "heading:1"
    }]
  };
  const aCacheSource = {
    sPath: "specs/cache.md",
    sText: "# Storage\n* {#s-cache}Caches values.\n"
      + "## Reading\n",
    vaKind: [ "s" ],
    vaTag: [{ sNodeId: "s:s-cache", sNavigationGroupKey: "heading:1" }],
    vaNavigationGroup: [{ sKey: "heading:1", sName: "Storage",
      nStartLine: 1, sParentKey: null }, {
      sKey: "heading:2", sName: "Reading", nStartLine: 3,
      sParentKey: "heading:1"
    }]
  };
  const vaModuleButton = [
    { dataset: { moduleId: "module-named" }, setAttribute: jest.fn() },
    { dataset: { moduleId: "module-other" }, setAttribute: jest.fn() }
  ];
  const aContext = {
    document: aDom.window.document,
    module: { exports: null },
    maNode: new Map([
      [ "s:s-read", { id: "s:s-read", sKey: "s-read", sType: "s",
        sPath: aSource.sPath, nLine: 2 } ],
      [ "s:s-write", { id: "s:s-write", sKey: "s-write", sType: "s",
        sPath: aSource.sPath, nLine: 4 } ],
      [ "s:s-cache", { id: "s:s-cache", sKey: "s-cache", sType: "s",
        sPath: aCacheSource.sPath, nLine: 2 } ],
      [ "tu:ut-read", { id: "tu:ut-read", sKey: "ut-read", sType: "tu",
        sPath: "test/storage.test.js", nLine: 8 } ],
      [ "impl:#im-read", { id: "impl:#im-read", sKey: "#im-read",
        sType: "impl", sPath: "src/storage.js", nLine: 1 } ]
    ]),
    maSource: new Map([[ aSource.sPath, aSource ], [ aCacheSource.sPath, aCacheSource ]]),
    sSelected: null,
    sSelectedModuleId: "old-module",
    sSelectedProposalId: "old-proposal",
    sActiveTab: "specs",
    eSourceFile,
    eSourceTitle,
    eSourceEmpty: { hidden: false },
    eSourceLocation: { hidden: false },
    eNodeRelations: { hidden: false },
    eNodeRelationsList: { replaceChildren: jest.fn() },
    eFileTree: {
      querySelectorAll: jest.fn(() => vaModuleButton)
    },
    fClearNonSourceView( sTitle ){
      eSourceFile.replaceChildren();
      eSourceTitle.textContent = sTitle;
    },
    fApplyModuleTagColor: jest.fn(),
    fSelectNode,
    fSelectFile( ...vaArg ){
      vaSelectFileCall.push( vaArg );
    },
    fAppendFileLinks( eParent, vsPath ){
      vaFileCall.push( vsPath.slice() );
      const eList = aDom.window.document.createElement( "ul" );
      vsPath.forEach(( sPath ) => {
        const eItem = aDom.window.document.createElement( "li" );
        eItem.textContent = sPath;
        eList.appendChild( eItem );
      });
      eParent.appendChild( eList );
    }
  };
  vm.runInNewContext( sFunctions, aContext );
  return {
    aContext, aDom, fShowModule: aContext.module.exports.fShowModule,
    faModuleFileGroups: aContext.module.exports.faModuleFileGroups,
    fAppendModuleSpecifications:
      aContext.module.exports.fAppendModuleSpecifications,
    eSourceFile, eSourceTitle, vaFileCall, vaSelectFileCall,
    fSelectNode, vaModuleButton
  };
};

// @spec specs/concord-tree-modules.md
// @proves s-gq2i9j
// @proves s-k7v3n9
// @proves s-qwagh7
// @proves s-lejmom
// @proves s-d2x5j7
/* {#ut-3ljvyt} */ test( "module detail shows member specs, files, and saved or fallback name", () => {
  const a = faHarness();
  a.aContext.sSelected = "tu:ut-read";
  const aNamed = {
    id: "module-named", name: "Storage Layer", color: "hsl(0 0% 40%)",
    specification_ids: [ "s-read", "s-write" ],
    files: [ "src/storage.js" ],
    implementation_groups: [{
      path: "src/storage.js", implementation_id: "#im-read",
      test_unit_ids: [ "#ut-read" ], integration_test_unit_ids: [],
      test_paths: [ "test/storage.test.js" ]
    }]
  };
  const aBefore = structuredClone( aNamed );

  a.fShowModule( aNamed );

  expect( a.eSourceTitle.textContent ).toBe( "Module · Storage Layer" );
  expect( a.eSourceFile.textContent ).toContain( "Specs" );
  expect( a.eSourceFile.textContent ).toContain( "Tests" );
  expect( a.eSourceFile.textContent ).toContain( "Code" );
  expect( a.eSourceFile.textContent ).toContain( "#s-read" );
  expect( a.eSourceFile.textContent ).toContain( "#s-write" );
  expect( a.eSourceFile.textContent ).toContain( "#ut-read" );
  expect( a.eSourceFile.textContent ).toContain( "#im-read" );
  expect( a.eSourceFile.textContent ).toContain( "test/storage.test.js" );
  expect( a.eSourceFile.textContent ).toContain( "src/storage.js" );
  const eSpecFile = a.eSourceFile.querySelector( ".module-specification-files > li" );
  expect( eSpecFile ).not.toBeNull();
  const eTestFile = a.eSourceFile.querySelector(
    '[data-module-kind="t"] .module-detail-file-link'
  );
  const eCodeFile = a.eSourceFile.querySelector(
    '[data-module-kind="c"] .module-detail-file-link'
  );
  expect( eTestFile.textContent ).toBe( "test/storage.test.js" );
  expect( eCodeFile.textContent ).toBe( "src/storage.js" );
  eTestFile.click();
  eCodeFile.click();
  expect( a.vaSelectFileCall ).toEqual([
    [ "test/storage.test.js", { bPushHistory: true, sTab: "t" } ],
    [ "src/storage.js", { bPushHistory: true, sTab: "c" } ]
  ]);
  expect( a.vaModuleButton.map(( eButton ) => eButton.setAttribute.mock.calls )).toEqual([
    [[ "aria-current", "true" ]], [[ "aria-current", "false" ]]
  ]);
  expect( a.aContext.sSelectedModuleId ).toBe( "module-named" );
  expect( a.aContext.sSelectedProposalId ).toBeNull();
  expect( a.aContext.sActiveTab ).toBe( "specs" );
  expect( a.eSourceFile.querySelector(
    '[data-module-kind="t"] [aria-current="page"]'
  ).textContent ).toBe( "#ut-read" );
  const vaNamedCategory = Array.from(
    a.eSourceFile.querySelectorAll( ".module-artifact-category" )
  );
  expect( vaNamedCategory.every(( eCategory ) => eCategory.open )).toBe( true );
  for( const [ nCategory, eCategory ] of vaNamedCategory.entries() ){
    eCategory.querySelector( "summary" ).click();
    expect( vaNamedCategory.map(( aItem ) => aItem.open )).toEqual(
      vaNamedCategory.map(( aItem, nIndex ) => nIndex !== nCategory )
    );
    expect( a.aContext.sSelectedModuleId ).toBe( "module-named" );
    expect( a.aContext.sSelected ).toBe( "tu:ut-read" );
    expect( a.eSourceFile.querySelector(
      '[data-module-kind="t"] [aria-current="page"]'
    ).textContent ).toBe( "#ut-read" );
    eCategory.querySelector( "summary" ).click();
    expect( vaNamedCategory.every(( aItem ) => aItem.open )).toBe( true );
  }
  expect( aNamed ).toEqual( aBefore );

  a.eSourceFile.replaceChildren();
  a.fShowModule({
    id: "module-unnamed", name: null, color: "hsl(120 58% 43%)",
    specification_ids: [], files: []
  });
  expect( a.eSourceTitle.textContent ).toBe( "Module · module-unnamed" );
  expect( a.eSourceFile.querySelectorAll( ".module-artifact-category" ) )
    .toHaveLength( 3 );
  const vaCategory = Array.from(
    a.eSourceFile.querySelectorAll( ".module-artifact-category" )
  );
  expect( vaCategory.every(( eCategory ) => eCategory.open )).toBe( true );
  vaCategory[ 1 ].querySelector( "summary" ).click();
  expect( vaCategory.map(( eCategory ) => eCategory.open )).toEqual([
    true, false, true
  ]);
  a.aDom.window.close();
});

// @spec specs/concord-tree-modules.md
// @proves s-vz6gje
// @proves s-4gldmr
// @proves s-mm6mno
/* {#ut-vkukf4} */ test( "module specification links expose file, heading, and snippet navigation", () => {
  const a = faHarness();
  const eDetail = a.aDom.window.document.createElement( "section" );
  a.fAppendModuleSpecifications( eDetail, {
    specification_ids: [ "s-read", "s-write", "s-cache" ]
  });

  const vaSpecFile = Array.from(
    eDetail.querySelectorAll( ".module-specification-files > li" )
  );
  expect( vaSpecFile ).toHaveLength( 2 );
  const eSpecFile = vaSpecFile[ 1 ];
  const eCacheFile = vaSpecFile[ 0 ];
  expect( eCacheFile.querySelector( ".module-detail-file-link" ).textContent )
    .toBe( "specs/cache.md" );
  expect( eCacheFile.querySelector( ".navigation-group-button" ).textContent )
    .toBe( "Storage" );
  expect( eCacheFile.textContent ).toContain( "#s-cache" );
  expect( eSpecFile.querySelector( ".module-detail-file-link" ).textContent )
    .toBe( "specs/storage.md" );
  const eStorageHeading = eSpecFile.querySelector(
    ".navigation-group > .navigation-group-button"
  );
  expect( eStorageHeading.textContent ).toBe( "Storage" );
  const eReadingHeading = eSpecFile.querySelector(
    ".navigation-group .navigation-group > .navigation-group-button"
  );
  expect( eReadingHeading.textContent ).toBe( "Reading" );
  const eSpecTag = Array.from( eSpecFile.querySelectorAll( "button" ))
    .find(( eButton ) => eButton.textContent === "#s-write" );
  expect( eSpecTag ).toBeDefined();
  eSpecTag.click();
  expect( a.fSelectNode ).toHaveBeenCalledWith( "s:s-write",
    { bPushHistory: true });
  eReadingHeading.click();
  expect( a.vaSelectFileCall[ 0 ]).toEqual([ "specs/storage.md", {
    bPushHistory: true, sTab: "s", nAnchorLine: 3,
    sNavigationGroupKey: "heading:2"
  } ]);
  eSpecFile.querySelector( ".module-detail-file-link" ).click();
  expect( a.vaSelectFileCall[ 1 ]).toEqual([ "specs/storage.md", {
    bPushHistory: true, sTab: "s"
  } ]);
  a.aDom.window.close();
});

// @proves s-qwagh7
// @proves s-lejmom
/* {#ut-8e6uyt} */ test( "module artifact groups collect the assigned test and implementation tags by file", () => {
  const a = faHarness();
  const vaTests = a.faModuleFileGroups({
    implementation_groups: [{ path: "src/storage.js",
      implementation_id: "#im-read", test_unit_ids: [ "#ut-read" ],
      integration_test_unit_ids: [], test_paths: [ "test/storage.test.js" ] }]
  }, "t");
  const vaCode = a.faModuleFileGroups({
    implementation_groups: [{ path: "src/storage.js",
      implementation_id: "#im-read" }]
  }, "impl");

  expect( vaTests ).toHaveLength( 1 );
  expect( vaTests[ 0 ].sPath ).toBe( "test/storage.test.js" );
  expect( vaTests[ 0 ].vaNode.map(( aNode ) => aNode.sKey )).toEqual([ "ut-read" ]);
  expect( vaCode ).toHaveLength( 1 );
  expect( vaCode[ 0 ].sPath ).toBe( "src/storage.js" );
  expect( vaCode[ 0 ].vaNode.map(( aNode ) => aNode.sKey )).toEqual([ "#im-read" ]);
  a.aDom.window.close();
});
