"use strict";

const { faRootForMarker } = require( "../scripts/spec-map-index.js" );

// @proves s-6p2zp4
// @proves s-gg0pvt
/* {#ut-2qoqcd} */ test( "reports root conclusion satisfaction and coverage", () => {
  const aRoot = { sId: "m-root", sPath: "intent/goal.md" };
  const aSatisfied = { sId: "s-one", sPath: "specs/one.md" };
  const aUnsatisfied = { sId: "s-two", sPath: "specs/two.md" };
  const avaConclusionForRoot = new Map([[
    aRoot, [ aSatisfied, aUnsatisfied ]
  ]]);
  const fbSatisfied = jest.fn(( aConclusion ) => (
    aConclusion === aSatisfied
  ));

  const aPartial = faRootForMarker(
    aRoot, avaConclusionForRoot, fbSatisfied
  );
  expect( aPartial ).toEqual({
    sPath: "intent/goal.md",
    aMarker: aRoot,
    vaConclusion: [
      { aMarker: aSatisfied, bSatisfied: true },
      { aMarker: aUnsatisfied, bSatisfied: false }
    ],
    cSatisfied: 1,
    bCovered: false
  });
  expect( fbSatisfied ).toHaveBeenCalledTimes( 2 );

  expect( faRootForMarker(
    aRoot, avaConclusionForRoot, () => true
  )).toMatchObject({ cSatisfied: 2, bCovered: true });
});
