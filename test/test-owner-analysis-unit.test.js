"use strict";

const {
  fasIdStmtForSpec, fasPathNaming, fasPathLinking
} = require( "../scripts/test-owner-path-analysis.js" );
const { fvaLegacyTestUnitForScope } = require(
  "../scripts/legacy-test-unit-scope.js"
);

// @proves s-0pez47
/* {#ut-0n7s79} */ test( "filters legacy test-unit links by owned test path", () => {
  const vaLegacyTestUnit = [
    { sTestPath: "test/selected.test.js", sId: "selected" },
    { sTestPath: "test/other.test.js", sId: "other" }
  ];

  expect( fvaLegacyTestUnitForScope(
    vaLegacyTestUnit,
    new Set([ "test/selected.test.js" ])
  )).toEqual([ vaLegacyTestUnit[ 0 ] ]);
  expect( fvaLegacyTestUnitForScope(
    vaLegacyTestUnit,
    new Set()
  )).toEqual([]);
});

// @proves s-2ca1f7
/* {#ut-93pxq5} */ test( "finds test paths owned by a named specification", () => {
  expect( fasPathNaming([
    { sPath: "test/a.test.js", vaOwner: [
      { sPathOwner: "specs/a.md" }, { sPathOwner: "specs/b.md" }
    ] },
    { sPath: "test/b.test.js", vaOwner: [{ sPathOwner: "specs/b.md" }] }
  ], "specs/a.md" )).toEqual(new Set([ "test/a.test.js" ]));
});

// @proves s-2ca1f7
/* {#ut-2nxk7c} */ test( "collects statement IDs marked in one specification", () => {
  const aInSpec = { sId: "s-in1111", sType: "s", sPath: "specs/a.md" };
  const aOtherPath = { sId: "s-out111", sType: "s", sPath: "specs/b.md" };
  const aOtherType = { sId: "m-mot111", sType: "m", sPath: "specs/a.md" };
  const aModel = { avaMarkerForId: new Map([
    [ aInSpec.sId, [ aInSpec ] ],
    [ aOtherPath.sId, [ aOtherPath ] ],
    [ aOtherType.sId, [ aOtherType ] ]
  ]) };
  expect( fasIdStmtForSpec( aModel, "specs/a.md" ))
    .toEqual(new Set([ aInSpec.sId ]));
});
