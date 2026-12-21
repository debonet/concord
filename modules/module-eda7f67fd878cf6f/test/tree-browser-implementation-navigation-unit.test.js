"use strict";

const assert = require( "assert" );
const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

const faData = () => ({
  vaNode: [{
    id: "s:s-alpha", sType: "s", sKey: "s-alpha", sPath: "spec/alpha.md",
    sText: "* {#s-alpha} Requirement.", nLine: 2, sLabel: "#s-alpha"
  }, {
    id: "impl:#im-alpha", sType: "impl", sKey: "#im-alpha",
    sPath: "src/alpha.js", sSourcePath: "src/alpha.js", nLine: 2,
    sText: "// #im-alpha\nconst alpha = true;", sLabel: "#im-alpha"
  }],
  vaEdge: [{ sFrom: "impl:#im-alpha", sTo: "s:s-alpha",
    sRelation: "implements" }],
  vaModule: [{
    id: "module-alpha", name: "Alpha", color: "#347f91",
    specification_ids: [ "s-alpha" ], files: [ "src/alpha.js" ],
    implementation_groups: [{ path: "src/alpha.js",
      implementation_id: "#im-alpha", specification_ids: [ "s-alpha" ],
      test_unit_ids: [], integration_test_unit_ids: [], test_paths: [] }]
  }],
  vsUnassignedSpec: [],
  vaModuleProposal: [],
  bHasModuleReport: true,
  sModuleReportStatus: "",
  vaSource: [{
    sPath: "spec/alpha.md", sText: "# Alpha\n* {#s-alpha} Requirement.\n",
    vaKind: [ "s" ], vaNavigationGroup: [],
    vaTag: [{ sNodeId: "s:s-alpha", nStart: 9, nEnd: 19,
      nSnippetStart: 0, nSnippetEnd: 34, sToken: "{#s-alpha}",
      sSnippetText: "{#s-alpha} Requirement.", bPseudo: false }]
  }, {
    sPath: "src/alpha.js",
    sText: "// @implements s-alpha\n// #im-alpha\nconst alpha = true;\n",
    vaKind: [ "c" ], vaNavigationGroup: [],
    vaTag: [{ sNodeId: "impl:#im-alpha", nStart: 23, nEnd: 34,
      nSnippetStart: 23, nSnippetEnd: 58, sToken: "// #im-alpha",
      sSnippetText: "// #im-alpha\nconst alpha = true;", bPseudo: false }]
  }]
});

// @proves s-7d4b2m
/* {#ut-e2jv4m} */ test( "following a spec implementation link opens and reveals its code file", () => {
  const { aDom, fClose } = fRunBrowserScript( faData(), {
    fBeforeLoad( aWindow ){
      aWindow.matchMedia = () => ({ matches: true });
      aWindow.HTMLElement.prototype.getBoundingClientRect = function(){
        if( this.matches( "#left-pane" )){
          return { top: 100, bottom: 400, height: 300 };
        }
        if( this.matches( ".tag-button" )){
          return { top: 500, bottom: 530, height: 30 };
        }
        return { top: 0, bottom: 40, height: 40 };
      };
      Object.defineProperty( aWindow.HTMLElement.prototype, "clientHeight", {
        get(){ return this.matches( "#left-pane" ) ? 300 : 0; }
      });
    }
  });
  const aDoc = aDom.window.document;
  try{
  aDoc.querySelector( ".module-button" ).click();
  aDoc.querySelector(
    '.module-artifact-category[data-module-kind="s"] summary'
  ).click();
  aDoc.querySelector( ".module-category-list button" ).click();
  assert.strictEqual(
    aDoc.querySelector( '#tab-modules' ).getAttribute( "aria-selected" ),
    "true", "selecting the spec keeps the Modules tab active"
  );
  const eImplementationLink = aDoc.querySelector(
    '#node-relations a[href="#node=impl%3A%23im-alpha"]'
  );
  assert.ok( eImplementationLink, "the spec shows its implementation link" );
  eImplementationLink.click();

  assert.strictEqual( aDoc.querySelector( '#tab-c' ).getAttribute( "aria-selected" ),
    "true", "the left pane switches to Code" );
  const eFile = aDoc.querySelector(
    '.file-button[data-file-path="src/alpha.js"]'
  );
  assert.ok( eFile, "the implementation file is listed" );
  assert.strictEqual( eFile.getAttribute( "aria-expanded" ), "true",
    "the implementation file is expanded" );
  assert.strictEqual( aDoc.querySelector( ".tag-button[aria-current='page']" )
    ?.textContent, "#im-alpha", "the selected implementation is exposed" );
  assert.ok( aDoc.querySelector( "#left-pane" ).scrollTop > 0,
    "the left pane scrolls to the selected implementation" );
  } finally{
    fClose();
  }
});

// @proves s-h4734p
// @proves s-9o22fp
/* {#ut-y199qb} */ test( "following a file relationship opens its tab and appends its breadcrumb", () => {
  const aData = faData();
  const aFile = {
    id: "c:src/helper.js", sType: "c", sKey: "src/helper.js",
    sPath: "src/helper.js", sSourcePath: "src/helper.js",
    sText: "const helper = true;", sLabel: "src/helper.js",
    vaUnit: [], vaLocation: []
  };
  aData.vaNode.push( aFile );
  aData.vaEdge.push({ sFrom: aFile.id, sTo: "s:s-alpha",
    sRelation: "implements", vaLocation: [] });
  aData.vaSource[ 0 ].vaTag = [{ sNodeId: "s:s-alpha", sToken: "{#s-alpha}",
    nStart: 0, nEnd: 10, nSnippetStart: 0, nSnippetEnd: 22,
    sSnippetText: "Requirement." }];
  aData.vaSource.push({ sPath: "src/helper.js", sText: "const helper = true;\n",
    vaKind: [ "c" ], vaNavigationGroup: [], vaTag: [] });
  const { aDom, fClose } = fRunBrowserScript( aData );
  const aDoc = aDom.window.document;
  try{
    aDoc.querySelector( "#tab-s" ).click();
    aDoc.querySelector(
      '.file-button[data-file-path="spec/alpha.md"]'
    ).click();
    aDoc.querySelector(
      '#source-file a[href="#node=s%3As-alpha"]'
    ).click();
    assert.deepStrictEqual(
      JSON.parse( JSON.stringify( aDom.window.history.state.vaBreadcrumb )),
      [ "s:s-alpha" ]
    );
    aDoc.querySelector(
      '#node-relations a[href="#node=c%3Asrc%2Fhelper.js"]'
    ).click();

    assert.strictEqual(
      aDoc.querySelector( '#tab-c' ).getAttribute( "aria-selected" ), "true"
    );
    assert.strictEqual(
      aDoc.querySelector( '.file-button[data-file-path="src/helper.js"]' )
        .getAttribute( "aria-expanded" ), "true"
    );
    assert.match( aDoc.querySelector( "#source-file" ).textContent,
      /const helper = true/ );
    assert.deepStrictEqual(
      JSON.parse( JSON.stringify( aDom.window.history.state.vaBreadcrumb )),
      [ "s:s-alpha", "c:src/helper.js" ]
    );
  }
  finally{ fClose(); }
});
