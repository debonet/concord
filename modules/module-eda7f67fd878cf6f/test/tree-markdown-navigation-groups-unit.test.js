"use strict";

const { faMarkdownNavigationGroups } = require( "../scripts/tree.js" );

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @proves s-s906ft
/* {#ut-o7qmcm} */ test( "groups Markdown headings by level and ignores fenced headings", () => {
  const aSource = {
    sPath: "specs/example.md",
    sText: [
      "# Purpose",
      "## **Nested** ##",
      "### Child",
      "## Sibling",
      "```md",
      "# fenced code",
      "````",
      "~~~~",
      "# fenced by a different marker",
      "~~~~",
      "####### Too deep",
      "#No space",
      ""
    ].join( "\n" ),
    vaNavigationGroup: []
  };

  faMarkdownNavigationGroups( aSource );

  expect( aSource.vaNavigationGroup.map(( aGroup ) => ({
    sName: aGroup.sName,
    nLevel: aGroup.nLevel,
    nStartLine: aGroup.nStartLine,
    nEndLine: aGroup.nEndLine,
    sParentKey: aGroup.sParentKey
  }))).toEqual([
    { sName: "Purpose", nLevel: 1, nStartLine: 1, nEndLine: 14,
      sParentKey: null },
    { sName: "Nested", nLevel: 2, nStartLine: 2, nEndLine: 4,
      sParentKey: "heading:1" },
    { sName: "Child", nLevel: 3, nStartLine: 3, nEndLine: 4,
      sParentKey: "heading:2" },
    { sName: "Sibling", nLevel: 2, nStartLine: 4, nEndLine: 14,
      sParentKey: "heading:1" }
  ]);
});
