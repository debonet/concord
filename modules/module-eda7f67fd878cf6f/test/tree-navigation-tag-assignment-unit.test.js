"use strict";

const { fAssignNavigationTags } = require( "../scripts/tree.js" );

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @proves s-s906ft
// @proves s-o5uz5a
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
