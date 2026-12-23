"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );
const { fRunBrowserScript, fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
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
  fExtract( "const fBindExclusiveDisclosures = ( vaDisclosure, fOnChange = () => {} ) => {" ),
  fExtract( "const fAppendModuleCategory = ( eParent, sName, sKind, fAppend,\n  bInitiallyOpen = true ) => {" ),
  fExtract( "const fAppendModuleTagNodes = ( eParent, vaNode, bGrid, bFromTree ) => {" ),
  fExtract( "const fAppendModuleFileGroups = ( eParent, aModule, sKind, bFromTree ) => {" ),
  fExtract( "const fAppendArtifactLinks = ( eParent, vsId, sType ) => {" ),
  fExtract( "const fAppendModuleSpecifications = ( eParent, aModule ) => {" ),
  fExtract( "const fShowModule = ( aModule ) => {" ),
  "module.exports = { faModuleFileGroups, fShowModule, fAppendModuleSpecifications, fAppendModuleFileGroups, fBindExclusiveDisclosures };"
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
  fRunBrowserSnippet( sFunctions, aContext );
  return {
    aContext, aDom, fShowModule: aContext.module.exports.fShowModule,
    faModuleFileGroups: aContext.module.exports.faModuleFileGroups,
    fAppendModuleFileGroups: aContext.module.exports.fAppendModuleFileGroups,
    fBindExclusiveDisclosures: aContext.module.exports.fBindExclusiveDisclosures,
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

// @proves s-k7v3n9
// @proves s-34hjvj
/* {#ut-ktvxs3} */ test( "opening a native module detail disclosure closes an open sibling", () => {
  const a = faHarness();
  const eParent = a.aDom.window.document.createElement( "section" );
  const vaDetails = [ "Specs", "Tests" ].map(( sName ) => {
    const eDetails = a.aDom.window.document.createElement( "details" );
    const eSummary = a.aDom.window.document.createElement( "summary" );
    eSummary.textContent = sName;
    eDetails.appendChild( eSummary );
    eParent.appendChild( eDetails );
    return eDetails;
  });
  a.fBindExclusiveDisclosures( vaDetails );
  vaDetails[ 0 ].open = true;
  vaDetails[ 0 ].dispatchEvent( new a.aDom.window.Event( "toggle" ));
  expect( vaDetails.map(( eDetails ) => eDetails.open )).toEqual([ true, false ]);

  vaDetails[ 1 ].open = true;
  vaDetails[ 1 ].dispatchEvent( new a.aDom.window.Event( "toggle" ));
  expect( vaDetails.map(( eDetails ) => eDetails.open )).toEqual([ false, true ]);
  a.aDom.window.close();
});

// @proves s-qwagh7
/* {#ut-xj8qpm} */ test( "selecting a module renders its grouped specification, test, and code evidence", () => {
  const sSpecText = "# Storage\n{#s-read} Read values.\n## Boundary\n{#s-empty} Handle emptiness.\n## Errors\n{#s-error} Report failures.\n";
  const faSpecTag = ( sId ) => {
    const sToken = "{#" + sId + "}";
    const nStart = sSpecText.indexOf( sToken );
    return { sNodeId: "s:" + sId, sToken, nStart,
      nEnd: nStart + sToken.length, nSnippetStart: nStart,
      nSnippetEnd: sSpecText.length, sSnippetText: sSpecText.slice( nStart ) };
  };
  const { aDom, fClose } = fRunBrowserScript({
    vaNode: [
      { id: "s:s-read", sType: "s", sKey: "s-read", sPath: "specs/storage.md", nLine: 2 },
      { id: "s:s-empty", sType: "s", sKey: "s-empty", sPath: "specs/storage.md", nLine: 4 },
      { id: "s:s-error", sType: "s", sKey: "s-error", sPath: "specs/storage.md", nLine: 6 },
      { id: "tu:ut-read", sType: "tu", sKey: "ut-read", sPath: "test/storage.test.js", nLine: 2 },
      { id: "impl:#im-read", sType: "impl", sKey: "#im-read", sPath: "src/storage.js", nLine: 2 }
    ], vaEdge: [], vaModule: [{ id: "module-named", name: "Storage Layer",
      color: "#456789", specification_ids: [ "s-read", "s-empty", "s-error" ], files: [ "src/storage.js" ],
      implementation_groups: [{ path: "src/storage.js", implementation_id: "#im-read",
        test_unit_ids: [ "#ut-read" ], integration_test_unit_ids: [],
        test_paths: [ "test/storage.test.js" ] }] }],
    vsUnassignedSpec: [], vaModuleProposal: [], bHasModuleReport: true,
    sModuleReportStatus: "", vaSource: [{ sPath: "specs/storage.md",
      sText: sSpecText,
      vaKind: [ "s" ], vaNavigationGroup: [
        { sKey: "storage", sName: "Storage", sType: "heading",
          sParentKey: null, nStartLine: 1, vaTag: [] },
        { sKey: "boundary", sName: "Boundary", sType: "heading",
          sParentKey: "storage", nStartLine: 3, vaTag: [] },
        { sKey: "errors", sName: "Errors", sType: "heading",
          sParentKey: "storage", nStartLine: 5, vaTag: [] }
      ], vaTag: [
        { ...faSpecTag( "s-read" ), sNavigationGroupKey: "storage" },
        { ...faSpecTag( "s-empty" ), sNavigationGroupKey: "boundary" },
        { ...faSpecTag( "s-error" ), sNavigationGroupKey: "errors" }
      ] }]
  });
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( ".module-button" ).click();
    const eDetail = aDoc.querySelector( "#source-file" );
    expect( aDoc.querySelector( "#source-title" ).textContent ).toBe( "Module · Storage Layer" );
    expect( eDetail.textContent ).toContain( "#s-read" );
    expect( eDetail.textContent ).toContain( "test/storage.test.js" );
    expect( eDetail.textContent ).toContain( "src/storage.js" );
    expect( eDetail.querySelector( '[data-module-kind="t"] .module-detail-file-link' ) ).not.toBeNull();
    expect( eDetail.querySelector( '[data-module-kind="c"] .module-detail-file-link' ) ).not.toBeNull();
    const vaHeading = Array.from( aDoc.querySelectorAll(
      ".module-navigation-heading"
    ));
    expect( vaHeading.map(( eHeading ) => eHeading.dataset.moduleNavigationHeading ) )
      .toEqual([ "Storage", "Boundary", "Errors" ]);
    const eStorage = vaHeading[ 0 ];
    expect( eStorage.querySelector(
      ":scope > .module-disclosure-toggle"
    ) ).toBeNull();
    const eBoundary = Array.from( aDoc.querySelectorAll(
      ".module-navigation-heading"
    )).find(( eHeading ) => eHeading.dataset.moduleNavigationHeading === "Boundary" );
    expect( eBoundary.querySelector( ".module-disclosure-children" ).hidden )
      .toBe( true );
    eBoundary.querySelector( ".module-disclosure-toggle" ).click();
    expect( eBoundary.querySelector( ".module-disclosure-children" ).hidden )
      .toBe( false );
    eBoundary.querySelector( ".module-source-link" ).click();
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "specs/storage.md" );
    expect( aDom.window.history.state.nAnchorLine ).toBe( 3 );
  }
  finally{ fClose(); }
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

// @proves s-qwagh7
// @proves s-lejmom
/* {#ut-4wft43} */ test( "module artifact groups merge duplicate assignments and sort files and tags", () => {
  const a = faHarness();
  a.aContext.maNode.set( "tu:ut-z", { id: "tu:ut-z", sKey: "ut-z",
    sType: "tu", sPath: "test/z.test.js", nLine: 9 } );
  a.aContext.maNode.set( "tu:ut-a", { id: "tu:ut-a", sKey: "ut-a",
    sType: "tu", sPath: "test/a.test.js", nLine: 4 } );
  a.aContext.maNode.set( "tu:it-first", { id: "tu:it-first",
    sKey: "it-first", sType: "tu", sPath: "test/a.test.js", nLine: 2 } );
  a.aContext.maNode.set( "tu:it-second", { id: "tu:it-second",
    sKey: "it-second", sType: "tu", sPath: "test/a.test.js", nLine: 4 } );
  a.aContext.maNode.set( "impl:#im-z", { id: "impl:#im-z", sKey: "#im-z",
    sType: "impl", sPath: "src/z.js", nLine: 8 } );
  a.aContext.maNode.set( "impl:#im-a", { id: "impl:#im-a", sKey: "#im-a",
    sType: "impl", sPath: "src/a.js", nLine: 1 } );

  const aModule = { implementation_groups: [
    { path: "src/z.js", implementation_id: "#im-z",
      test_unit_ids: [ "#ut-z", "#ut-a" ],
      integration_test_unit_ids: [ "#it-first" ] },
    { path: "src/a.js", implementation_id: "#im-a",
      test_unit_ids: [ "#ut-a", "#unknown" ],
      integration_test_unit_ids: [ "#it-second", "#it-first" ] }
  ] };

  expect( a.faModuleFileGroups( aModule, "t" ) ).toEqual([
    { sPath: "test/a.test.js", vaNode: [
      a.aContext.maNode.get( "tu:it-first" ),
      a.aContext.maNode.get( "tu:it-second" ),
      a.aContext.maNode.get( "tu:ut-a" )
    ] },
    { sPath: "test/z.test.js", vaNode: [
      a.aContext.maNode.get( "tu:ut-z" )
    ] }
  ]);
  expect( a.faModuleFileGroups( aModule, "impl" ) ).toEqual([
    { sPath: "src/a.js", vaNode: [ a.aContext.maNode.get( "impl:#im-a" ) ] },
    { sPath: "src/z.js", vaNode: [ a.aContext.maNode.get( "impl:#im-z" ) ] }
  ]);
  a.aDom.window.close();
});

// @proves s-lejmom
/* {#ut-10vkks} */ test( "tree module file disclosures start closed, toggle exclusively, and navigate to the full file", () => {
  const a = faHarness();
  a.aContext.maNode.set( "impl:#im-next", { id: "impl:#im-next",
    sKey: "#im-next", sType: "impl", sPath: "src/next.js", nLine: 4 } );
  const eParent = a.aDom.window.document.createElement( "section" );
  a.fAppendModuleFileGroups( eParent, { implementation_groups: [
    { path: "src/storage.js", implementation_id: "#im-read" },
    { path: "src/next.js", implementation_id: "#im-next" }
  ] }, "impl", true );

  const vaFile = Array.from( eParent.querySelectorAll(
    ".module-artifact-file-disclosure"
  ));
  expect( vaFile ).toHaveLength( 2 );
  const vaToggle = vaFile.map(( eDisclosure ) => eDisclosure.querySelector(
    ".module-disclosure-toggle"
  ));
  expect( vaToggle.map(( eToggle ) => [ eToggle.type,
    eToggle.getAttribute( "aria-expanded" ), eToggle.getAttribute( "aria-label" ) ]) )
    .toEqual([
      [ "button", "false", "Toggle src/next.js" ],
      [ "button", "false", "Toggle src/storage.js" ]
    ]);
  const vaContents = vaFile.map(( eDisclosure ) => eDisclosure.querySelector(
    ".module-disclosure-children"
  ));
  expect( vaContents.map(( eContents ) => eContents.hidden )).toEqual([ true, true ]);

  vaToggle[ 0 ].click();
  expect( vaToggle.map(( eToggle ) => eToggle.getAttribute( "aria-expanded" )) )
    .toEqual([ "true", "false" ]);
  expect( vaContents.map(( eContents ) => eContents.hidden )).toEqual([ false, true ]);
  vaToggle[ 1 ].click();
  expect( vaToggle.map(( eToggle ) => eToggle.getAttribute( "aria-expanded" )) )
    .toEqual([ "false", "true" ]);
  expect( vaContents.map(( eContents ) => eContents.hidden )).toEqual([ true, false ]);
  vaToggle[ 1 ].click();
  expect( vaToggle.map(( eToggle ) => eToggle.getAttribute( "aria-expanded" )) )
    .toEqual([ "false", "false" ]);
  expect( vaContents.map(( eContents ) => eContents.hidden )).toEqual([ true, true ]);

  const eFileLink = vaFile[ 0 ].querySelector( ".module-source-link" );
  expect( eFileLink.getAttribute( "href" ) ).toBe( "#file=src%2Fnext.js" );
  eFileLink.click();
  expect( a.vaSelectFileCall ).toEqual([[ "src/next.js", {
    bPushHistory: true, sTab: "c", bFromTree: true, nLeftViewportTop: 0
  } ]]);
  a.aDom.window.close();
});
