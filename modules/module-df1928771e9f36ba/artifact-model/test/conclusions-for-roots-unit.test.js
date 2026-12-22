"use strict";

const { favaConclusionForRefs } = require( "../scripts/specification-roots.js" );

// @spec modules/module-df1928771e9f36ba/specs/specification-roots.md
// @proves s-95p3cr
// @proves s-gymqyq
// @proves s-13qcjo
/* {#ut-h3idfo} */ test( "groups resolving root references and inclusions by their conclusions", () => {
  const aMotive = { sId: "m-root" };
  const aStatementRoot = { sId: "s-root" };
  const aConclusionA = { sId: "s-a" };
  const aConclusionB = { sId: "s-b" };
  const aUnresolvedConclusion = { sId: "s-unresolved" };

  const vaConclusion = favaConclusionForRefs([
    { aRef: { aTarget: aMotive }, aMarker: aConclusionA },
    { aRef: { aTarget: aStatementRoot }, aMarker: aConclusionB },
    { aRef: { aTarget: aMotive }, aMarker: aConclusionA }
  ], [
    { sReason: null, aTarget: aMotive, aMarker: aConclusionB },
    {
      sReason: "names an id marked nowhere",
      aTarget: null,
      aMarker: aUnresolvedConclusion
    }
  ]);

  expect( vaConclusion ).toEqual(new Map([
    [ aMotive, [ aConclusionA, aConclusionB ] ],
    [ aStatementRoot, [ aConclusionB ] ]
  ]));
});
