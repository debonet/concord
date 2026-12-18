"use strict";

const { faFunctionNavigationGroups } = require( "../scripts/tree.js" );

// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
// @proves s-o5uz5a
/* {#ut-72ibj3} */ test( "groups nested named functions under their innermost declaration", () => {
  const aSource = {
    sPath: "src/example.js",
    bCode: true,
    sText: [
      "function outer() {",
      "  function inner() {",
      "    return true;",
      "  }",
      "  return inner();",
      "}",
      "function sibling() { return false; }",
      ""
    ].join( "\n" ),
    vaNavigationGroup: []
  };

  faFunctionNavigationGroups( aSource );

  expect( aSource.vaNavigationGroup.map(( aGroup ) => ({
    sName: aGroup.sName,
    sType: aGroup.sType,
    nStartLine: aGroup.nStartLine,
    nEndLine: aGroup.nEndLine,
    sParentKey: aGroup.sParentKey
  }))).toEqual([
    { sName: "outer", sType: "function", nStartLine: 1, nEndLine: 6,
      sParentKey: null },
    { sName: "inner", sType: "function", nStartLine: 2, nEndLine: 4,
      sParentKey: "function:1:0" },
    { sName: "sibling", sType: "function", nStartLine: 7, nEndLine: 7,
      sParentKey: null }
  ]);
});
