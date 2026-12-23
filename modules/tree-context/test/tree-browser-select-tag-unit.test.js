"use strict";

const assert = require( "assert" );
const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

const faData = () => ({
  vaNode: [{ id: "s:s-alpha", sType: "s", sKey: "s-alpha",
    sPath: "spec/alpha.md", sText: "* {#s-alpha} Requirement.",
    nLine: 2, sLabel: "#s-alpha" }],
  vaEdge: [],
  vaModule: [{ id: "module-alpha", name: "Alpha", color: "#347f91",
    specification_ids: [ "s-alpha" ], files: [], implementation_groups: [] }],
  vsUnassignedSpec: [], vaModuleProposal: [], bHasModuleReport: true,
  sModuleReportStatus: "",
  vaSource: [{ sPath: "spec/alpha.md",
    sText: "# Alpha\n* {#s-alpha} Requirement.\n", vaKind: [ "s" ],
    vaNavigationGroup: [], vaTag: [{ sNodeId: "s:s-alpha", nStart: 9,
      nEnd: 19, nSnippetStart: 0, nSnippetEnd: 34,
      sToken: "{#s-alpha}", sSnippetText: "{#s-alpha} Requirement.",
      bPseudo: false }, { sNodeId: null, nStart: 22,
      nEnd: 31, nSnippetStart: 20, nSnippetEnd: 35,
      sToken: "@unknown", sSnippetText: "x".repeat( 401 ),
      bPseudo: false }] }]
});

// @proves s-46e2n8
// @proves s-4ke08t
// @proves s-hb9lk5
// @proves s-m9y3o3
// @proves s-mj7kdq
// @proves s-p7cquo
// @proves s-vg8mup
// @proves s-0jh0fh
// @proves s-4dzcmn
// @proves s-9b815b
/* {#ut-0iex6a} */ test( "selecting a spec tag updates the file, breadcrumb, snippet, and history", () => {
  const { aDom, fClose } = fRunBrowserScript( faData());
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( ".module-button" ).click();
    aDoc.querySelector(
      '.module-artifact-category[data-module-kind="s"] summary'
    ).click();
    aDoc.querySelector( ".module-category-list button" ).click();

    assert.strictEqual( aDoc.querySelector( ".module-category-list [aria-current='page']" )
      ?.textContent, "#s-alpha" );
    assert.match( aDoc.querySelector( "#breadcrumbs" ).textContent, /#s-alpha/ );
    assert.match( aDoc.querySelector( "#source-file" ).textContent,
      /Requirement\./ );
    assert.strictEqual( aDom.window.history.state.sNodeId, "s:s-alpha" );
    assert.strictEqual( aDom.window.history.state.sPath, "spec/alpha.md" );
    assert.strictEqual( aDom.window.history.state.sTagKey,
      "spec/alpha.md#9" );
    assert.strictEqual( aDom.window.history.state.vaBreadcrumb.join( "," ),
      "s:s-alpha" );
    assert.strictEqual( aDoc.querySelector( "#context-path" ).hidden, true,
      "a tree selection starts a fresh context path" );
    assert.strictEqual( aDoc.querySelector( "#tab-s" )
      .getAttribute( "aria-selected" ), "false",
      "the configured module preference remains active on tree selection" );

    aDoc.querySelector( "#tab-s" ).click();
    aDoc.querySelector( '.file-button[data-file-path="spec/alpha.md"]' )
      .click();
    assert.strictEqual( aDoc.querySelector(
      '[data-tag-key="spec/alpha.md#22"]'
    ).title.length, 401,
    "previews longer than 400 characters are clipped and marked with an ellipsis" );
    assert.strictEqual( aDom.window.history.state.sTagKey, null,
      "selecting the file replaces the selected tag with the file" );
    aDoc.querySelector(
      '#source-file a[href="#node=s%3As-alpha"]'
    ).click();
    assert.strictEqual( aDoc.querySelector( "#tab-s" )
      .getAttribute( "aria-selected" ), "true" );
    assert.strictEqual( aDom.window.history.state.sTagKey,
      "spec/alpha.md#9",
      "following a source occurrence restores its tag selection" );
    assert.strictEqual( aDom.window.history.state.sNodeId, "s:s-alpha" );
    assert.strictEqual( aDom.window.history.state.vaBreadcrumb.join( "," ),
      "s:s-alpha" );
    assert.strictEqual( aDoc.querySelector( "#context-path" ).hidden, true );

    // The extra source tag has no graph node. Selecting it from the source
    // still records the file/tag occurrence and clears node context.
    aDoc.querySelector( '.file-button[data-file-path="spec/alpha.md"]' )
      .click();
    const eUnknownSourceLink = Array.from(
      aDoc.querySelectorAll( ".source-tag-local" )
    ).find(( eLink ) => eLink.textContent === "@unknown" );
    assert.ok( eUnknownSourceLink, "the unlinked source tag remains navigable" );
    eUnknownSourceLink.click();
    assert.strictEqual( aDom.window.history.state.sNodeId, null );
    assert.strictEqual( aDom.window.history.state.sPath, "spec/alpha.md" );
    assert.strictEqual( aDom.window.history.state.sTagKey,
      "spec/alpha.md#22" );
    assert.strictEqual( aDom.window.history.state.vaBreadcrumb.length, 0 );
    assert.strictEqual( aDoc.querySelector( "#context-path" ).hidden, true );
    const eUnknownTreeTag = aDoc.querySelector(
      '[data-tag-key="spec/alpha.md#22"]'
    );
    assert.strictEqual( aDoc.activeElement, eUnknownTreeTag,
      "source-origin selection focuses its matching left-pane tag" );
  }
  finally{ fClose(); }
});
