"use strict";

const { fvaLegacyTestUnitForScope } = require( "../scripts/spec-map-index.js" );

// @spec specs/spec-map.md
// @proves s-0pez47
/* {#ut-5mgb3q} */ test( "keeps only legacy test-unit links owned by the requested spec", () => {
  const vaLegacyTestUnit = [
    { sTestPath: "test/selected.test.js", sId: "first" },
    { sTestPath: "test/other.test.js", sId: "other" },
    { sTestPath: "test/selected.test.js", sId: "second" }
  ];

  expect( fvaLegacyTestUnitForScope(
    vaLegacyTestUnit, new Set([ "test/selected.test.js" ])
  )).toEqual([ vaLegacyTestUnit[ 0 ], vaLegacyTestUnit[ 2 ] ]);
  expect( fvaLegacyTestUnitForScope( vaLegacyTestUnit, new Set() )).toEqual([]);
});
