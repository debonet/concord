"use strict";

const { fAssignNavigationTags } = require( "../scripts/tree.js" );

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @proves s-s906ft
// @proves s-q8m2v5
/* {#ut-1o1wcc} */ test( "assigns tags to the nearest Markdown heading or code declaration", () => {
  const sMarkdown = "# Purpose\n## Details\nbody\n# Later\n";
  const aMarkdownTag = {
    nStart: sMarkdown.indexOf( "body" ), sToken: "{#s-body}",
    sKey: "tag:body"
  };
  const aMarkdown = {
    sPath: "specs/example.md", sText: sMarkdown,
    vaTag: [ aMarkdownTag ],
    vaNavigationGroup: [
      { sKey: "heading:1", sType: "heading", nStartLine: 1,
        nEndLine: 5, sParentKey: null, vaTag: [] },
      { sKey: "heading:2", sType: "heading", nStartLine: 2,
        nEndLine: 4, sParentKey: "heading:1", vaTag: [] },
      { sKey: "heading:4", sType: "heading", nStartLine: 4,
        nEndLine: 5, sParentKey: null, vaTag: [] }
    ]
  };
  fAssignNavigationTags( aMarkdown, new Map());
  expect( aMarkdownTag.sNavigationGroupKey ).toBe( "heading:2" );
  expect( aMarkdown.vaNavigationGroup[ 1 ].vaTag ).toContain( aMarkdownTag );

  const aCodeTag = {
    sToken: "@implements s-example", nStart: 0,
    nSourceStartLine: 2, nSourceEndLine: 4,
    sNodeId: "impl:#im-example", bFileWide: false
  };
  const aFileWideTag = {
    sToken: "@implements s-whole-file", nStart: 0,
    bFileWide: true
  };
  const aCode = {
    sPath: "src/example.js",
    sText: "function outer() {\n  function inner() {\n  }\n}\n",
    vaTag: [ aCodeTag, aFileWideTag ],
    vaNavigationGroup: [
      { sKey: "function:outer", sType: "function", nStartLine: 1,
        nEndLine: 4, nStart: 0, nEnd: 45, sParentKey: null, vaTag: [] },
      { sKey: "function:inner", sType: "function", nStartLine: 2,
        nEndLine: 3, nStart: 20, nEnd: 42, sParentKey: "function:outer",
        vaTag: [] }
    ]
  };
  fAssignNavigationTags( aCode, new Map());
  expect( aCodeTag.sNavigationGroupKey ).toBe( "function:inner" );
  expect( aCode.vaNavigationGroup[ 1 ].vaTag ).toContain( aCodeTag );
  expect( aFileWideTag.sNavigationGroupKey ).toBeUndefined();
});

// @proves s-q8m2v5
/* {#ut-nav002} */ test( "assigns tags from indexed snippet ranges and ignores missing matches", () => {
  const aTag = { sNodeId: "impl:#im-indexed", nStart: 0 };
  const aMissing = { sNodeId: "impl:#im-missing", nStart: 1,
    nSourceStartLine: 8, nSourceEndLine: 9 };
  const aSource = {
    sPath: "src/example.js",
    sText: "function outer() {\n  function inner() {\n  }\n}\n",
    vaTag: [ aTag, aMissing ],
    vaNavigationGroup: [
      { sKey: "function:outer", sType: "function", nStartLine: 1,
        nEndLine: 5, nStart: 0, nEnd: 47, sParentKey: null, vaTag: [] },
      { sKey: "function:inner", sType: "function", nStartLine: 2,
        nEndLine: 4, nStart: 20, nEnd: 43, sParentKey: "function:outer", vaTag: [] }
    ]
  };
  const maNode = new Map([[ "impl:#im-indexed", {
    nSnippetStart: aSource.sText.indexOf( "function inner" ),
    nSnippetEnd: aSource.sText.indexOf( "  }" ) + 3
  }]]);

  fAssignNavigationTags( aSource, maNode );

  expect( aTag.sNavigationGroupKey ).toBe( "function:inner" );
  expect( aSource.vaNavigationGroup[ 1 ].vaTag ).toContain( aTag );
  expect( aMissing.sNavigationGroupKey ).toBeUndefined();
  expect( aSource.vaNavigationGroup.every(( aGroup ) => (
    !aGroup.vaTag.includes( aMissing )
  ))).toBe( true );
});

// @proves s-d5j9k3
/* {#ut-nav003} */ test( "places file-wide and unbounded code tags under the nearest source headings", () => {
  const sText = [ "# Outer", "## Inner", "@implements s-file-wide",
    "@implements s-unbounded", "## Sibling", "@implements s-sibling",
    "outside headings" ].join( "\n" );
  const vaTag = [
    { sToken: "@implements s-file-wide", nStart: sText.indexOf( "@implements s-file-wide" ),
      bFileWide: true },
    { sToken: "@implements s-unbounded", nStart: sText.indexOf( "@implements s-unbounded" ) },
    { sToken: "@implements s-sibling", nStart: sText.indexOf( "@implements s-sibling" ) },
    { sToken: "@implements s-outside", nStart: sText.indexOf( "outside headings" ),
      bFileWide: true }
  ];
  const aSource = {
    sPath: "src/example.js", sText, vaTag,
    vaNavigationGroup: [
      { sKey: "heading:1", sType: "heading", nStartLine: 1,
        nEndLine: 7, sParentKey: null, vaTag: [] },
      { sKey: "heading:2", sType: "heading", nStartLine: 2,
        nEndLine: 4, sParentKey: "heading:1", vaTag: [] },
      { sKey: "heading:5", sType: "heading", nStartLine: 5,
        nEndLine: 7, sParentKey: "heading:1", vaTag: [] }
    ]
  };

  fAssignNavigationTags( aSource, new Map());

  expect( vaTag.map(( aTag ) => aTag.sNavigationGroupKey )).toEqual([
    "heading:2", "heading:1", "heading:5", undefined
  ]);
  expect( aSource.vaNavigationGroup[ 1 ].vaTag ).toEqual([ vaTag[ 0 ] ]);
  expect( aSource.vaNavigationGroup[ 0 ].vaTag ).toEqual([ vaTag[ 1 ] ]);
  expect( aSource.vaNavigationGroup[ 2 ].vaTag ).toEqual([ vaTag[ 2 ] ]);
});
